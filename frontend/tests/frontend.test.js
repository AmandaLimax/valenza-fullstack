import test from "node:test";
import assert from "node:assert/strict";

// Simula o navegador: localStorage (notificações) e fetch (API REST).
const storage = new Map();
globalThis.localStorage = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) };
const calls = [];
let nextResponse = null;
globalThis.fetch = async (url, options = {}) => {
    calls.push({ url, method: options.method ?? "GET", body: options.body ? JSON.parse(options.body) : null });
    const { status = 200, body = null } = nextResponse ?? {};
    return { status, ok: status >= 200 && status < 300, json: async () => body };
};
const respond = (status, body) => { nextResponse = { status, body }; };

const valenza = await import("../src/lib/valenza.js");
const { API_URL } = await import("../src/lib/api.js");
const { requiresReason, statusBadgeClass } = await import("../src/lib/status.js");
const { readNotifications, addNotification, markAllRead, unreadCount } = await import("../src/lib/notifications.js");

const apiItem = (overrides = {}) => ({
    id: 1, dataHora: "2026-02-01T00:00:00", idLinha: 1, linha: "Linha 01", idTurno: 3, turno: "Noite",
    idStatus: 1, status: "Operando", idMotivoParada: null, motivoParada: null,
    metaProducaoUnid: 820, producaoRealizadaUnid: 681, tempoDisponivelMin: 60, tempoProdutivoMin: 56,
    tempoParadaMin: 4, perdasUnid: 139, eficienciaPct: 83.0, utilizacaoPct: 93.3, observacao: null, ...overrides,
});

test("converte o registro da API para o formato das telas", () => {
    const row = valenza.toRecord(apiItem());
    assert.equal(row.record_date, "2026-02-01");
    assert.equal(row.time, "00:00");
    assert.equal(row.line, "Linha 01");
    assert.equal(row.lost_units, 139);
    assert.equal(row.efficiency_pct, 83);
    assert.equal(valenza.formatDateTime(row), "01/02/2026 00:00");
});

test("monta o corpo da requisição com ids numéricos e motivo opcional", () => {
    const body = valenza.toRequest({
        date_time: "2026-05-16T04:00", line_id: "2", shift_id: "1", status_id: "2", reason_id: "4",
        planned_units: "760", produced_units: "300", available_minutes: "60", productive_minutes: "25", notes: "",
    });
    assert.deepEqual(body, {
        dataHora: "2026-05-16T04:00:00", idLinha: 2, idTurno: 1, idStatus: 2, idMotivoParada: 4,
        metaProducaoUnid: 760, producaoRealizadaUnid: 300, tempoDisponivelMin: 60, tempoProdutivoMin: 25, observacao: null,
    });
    assert.equal(valenza.toRequest({ date_time: "2026-05-16T04:00", reason_id: "" }).idMotivoParada, null);
});

test("busca a produção na API e trata erros devolvidos por ela", async () => {
    respond(200, [apiItem(), apiItem({ id: 2 })]);
    const rows = await valenza.fetchProduction();
    assert.equal(rows.length, 2);
    assert.equal(calls.at(-1).url, `${API_URL}/producao`);

    respond(422, { mensagem: "Informe o motivo da parada para o status Parada.", detalhes: [] });
    await assert.rejects(valenza.createProductionRecord({ date_time: "2026-05-16T04:00" }), /motivo da parada/);
    assert.equal(calls.at(-1).method, "POST");
});

test("envia PUT e DELETE para o registro certo", async () => {
    respond(200, apiItem({ id: 7 }));
    await valenza.updateProductionRecord(7, { date_time: "2026-02-01T00:00", line_id: "1", shift_id: "3", status_id: "1", planned_units: "820", produced_units: "700", available_minutes: "60", productive_minutes: "56" });
    assert.equal(calls.at(-1).url, `${API_URL}/producao/7`);
    assert.equal(calls.at(-1).method, "PUT");
    respond(204, null);
    await valenza.deleteProductionRecord(7);
    assert.equal(calls.at(-1).method, "DELETE");
});

test("filtra por período, linha, turno, status, motivo e pesquisa", () => {
    const rows = [
        valenza.toRecord(apiItem({ id: 1, dataHora: "2026-05-15T10:00:00" })),
        valenza.toRecord(apiItem({ id: 2, dataHora: "2026-05-16T10:00:00", linha: "Linha 02", turno: "Manhã", status: "Parada", motivoParada: "Higienização" })),
    ];
    const f = valenza.emptyFilters;
    assert.deepEqual(valenza.applyFilters(rows, { ...f, start: "2026-05-16" }).map((r) => r.id), [2]);
    assert.deepEqual(valenza.applyFilters(rows, { ...f, line: "Linha 01" }).map((r) => r.id), [1]);
    assert.deepEqual(valenza.applyFilters(rows, { ...f, shift: "Manhã", status: "Parada" }).map((r) => r.id), [2]);
    assert.deepEqual(valenza.applyFilters(rows, { ...f, reason: "Higienização" }).map((r) => r.id), [2]);
    assert.deepEqual(valenza.applyFilters(rows, { ...f, search: "higien" }).map((r) => r.id), [2]);
    assert.deepEqual(valenza.downtimeRecords(rows).map((r) => r.id), [2]);
});

test("calcula os indicadores e lida com lista vazia", () => {
    const rows = [
        valenza.toRecord(apiItem({ metaProducaoUnid: 100, producaoRealizadaUnid: 80, perdasUnid: 20, eficienciaPct: 80, tempoProdutivoMin: 30 })),
        valenza.toRecord(apiItem({ metaProducaoUnid: 100, producaoRealizadaUnid: 100, perdasUnid: 0, eficienciaPct: 100, tempoProdutivoMin: 60 })),
    ];
    const k = valenza.productionKpis(rows);
    assert.equal(k.produced, 180);
    assert.equal(k.goalPct, 90);
    assert.equal(k.efficiencyAvg, 90);
    assert.equal(k.losses, 20);
    assert.equal(k.productivePct, 75);
    assert.equal(k.downtimeMinutes, 30);
    assert.equal(valenza.productionKpis([]).goalPct, 0);
    assert.equal(valenza.comparison(rows, (r) => r.line)[0].eficiencia, 90);
});

test("status do banco: Parada e Setup exigem motivo", () => {
    assert.equal(requiresReason("Operando"), false);
    assert.equal(requiresReason("Parada"), true);
    assert.equal(requiresReason("Setup"), true);
    assert.match(statusBadgeClass("Parada"), /status-parada/);
});

test("notificações são guardadas, contadas e marcadas como lidas", () => {
    storage.clear();
    globalThis.crypto ??= { randomUUID: () => String(Math.random()) };
    assert.equal(unreadCount(), 0);
    addNotification("Status alterado.");
    assert.equal(unreadCount(), 1);
    markAllRead();
    assert.equal(unreadCount(), 0);
    assert.equal(readNotifications().length, 1);
});
