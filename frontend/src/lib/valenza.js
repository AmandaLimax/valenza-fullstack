import { api } from "./api.js";

// ---------- Conversão entre o formato da API e o formato usado nas telas ----------

/** Converte um registro da API (/api/producao) para o formato das telas. */
export function toRecord(item) {
    const dateTime = String(item.dataHora);
    return {
        id: item.id,
        date_time: dateTime,
        record_date: dateTime.slice(0, 10),
        time: dateTime.slice(11, 16),
        line_id: item.idLinha,
        line: item.linha,
        shift_id: item.idTurno,
        shift: item.turno,
        status_id: item.idStatus,
        status: item.status,
        reason_id: item.idMotivoParada ?? null,
        reason: item.motivoParada ?? null,
        planned_units: item.metaProducaoUnid,
        produced_units: item.producaoRealizadaUnid,
        available_minutes: item.tempoDisponivelMin,
        productive_minutes: item.tempoProdutivoMin,
        downtime_minutes: item.tempoParadaMin,
        lost_units: item.perdasUnid,
        efficiency_pct: Number(item.eficienciaPct),
        utilization_pct: Number(item.utilizacaoPct),
        notes: item.observacao ?? "",
    };
}

/** Converte os campos do formulário para o corpo esperado pela API. */
export function toRequest(form) {
    const dateTime = form.date_time.length === 16 ? `${form.date_time}:00` : form.date_time;
    return {
        dataHora: dateTime,
        idLinha: Number(form.line_id),
        idTurno: Number(form.shift_id),
        idStatus: Number(form.status_id),
        idMotivoParada: form.reason_id ? Number(form.reason_id) : null,
        metaProducaoUnid: Number(form.planned_units),
        producaoRealizadaUnid: Number(form.produced_units),
        tempoDisponivelMin: Number(form.available_minutes),
        tempoProdutivoMin: Number(form.productive_minutes),
        observacao: form.notes ? form.notes : null,
    };
}

// ---------- Chamadas à API ----------

export async function fetchProduction() {
    const items = await api.get("/producao");
    return items.map(toRecord);
}

/** Listas de apoio vindas do banco: linhas, turnos, status e motivos de parada. */
export async function fetchLookups() {
    const [lines, shifts, statuses, reasons] = await Promise.all([
        api.get("/linhas"),
        api.get("/turnos"),
        api.get("/status"),
        api.get("/motivos-parada"),
    ]);
    return { lines, shifts, statuses, reasons };
}

export async function createProductionRecord(form) {
    return toRecord(await api.post("/producao", toRequest(form)));
}

export async function updateProductionRecord(id, form) {
    return toRecord(await api.put(`/producao/${id}`, toRequest(form)));
}

export async function deleteProductionRecord(id) {
    await api.delete(`/producao/${id}`);
}

// ---------- Filtros e indicadores (calculados no navegador sobre os dados da API) ----------

export const emptyFilters = {
    start: "",
    end: "",
    line: "todas",
    shift: "todos",
    status: "todos",
    reason: "todos",
    search: "",
};

function inRange(date, f) {
    if (f.start && date < f.start)
        return false;
    if (f.end && date > f.end)
        return false;
    return true;
}

export function applyFilters(rows, f) {
    const term = f.search.trim().toLowerCase();
    return rows.filter((r) => {
        if (!inRange(r.record_date, f))
            return false;
        if (f.line !== "todas" && r.line !== f.line)
            return false;
        if (f.shift !== "todos" && r.shift !== f.shift)
            return false;
        if (f.status !== "todos" && r.status !== f.status)
            return false;
        if (f.reason !== "todos" && r.reason !== f.reason)
            return false;
        if (term) {
            const haystack = [formatDate(r.record_date), r.time, r.line, r.shift, r.status, r.reason ?? ""]
                .join(" ")
                .toLowerCase();
            if (!haystack.includes(term))
                return false;
        }
        return true;
    });
}

/** Registros com interrupção (status Parada ou Setup), que sempre têm motivo. */
export function downtimeRecords(rows) {
    return rows.filter((r) => r.reason);
}

export function sum(rows, pick) {
    return rows.reduce((acc, row) => acc + pick(row), 0);
}

export function average(rows, pick) {
    return rows.length > 0 ? sum(rows, pick) / rows.length : 0;
}

export function productionKpis(rows) {
    const planned = sum(rows, (r) => r.planned_units);
    const produced = sum(rows, (r) => r.produced_units);
    const available = sum(rows, (r) => r.available_minutes);
    const productive = sum(rows, (r) => r.productive_minutes);
    return {
        planned,
        produced,
        records: rows.length,
        goalPct: planned > 0 ? (produced / planned) * 100 : 0,
        efficiencyAvg: average(rows, (r) => r.efficiency_pct),
        losses: sum(rows, (r) => r.lost_units),
        productivity: productive > 0 ? produced / (productive / 60) : 0,
        availableMinutes: available,
        productiveMinutes: productive,
        downtimeMinutes: Math.max(available - productive, 0),
        productivePct: available > 0 ? (productive / available) * 100 : 0,
    };
}

export function groupBy(rows, key) {
    const map = new Map();
    for (const row of rows) {
        const k = key(row);
        if (!map.has(k))
            map.set(k, []);
        map.get(k).push(row);
    }
    return map;
}

export function comparison(rows, key) {
    return [...groupBy(rows, key).entries()]
        .map(([name, group]) => {
        const planned = sum(group, (r) => r.planned_units);
        const produced = sum(group, (r) => r.produced_units);
        return {
            name,
            planejado: planned,
            realizado: produced,
            resultado: planned > 0 ? (produced / planned) * 100 : 0,
            eficiencia: average(group, (r) => r.efficiency_pct),
        };
    })
        .sort((a, b) => b.eficiencia - a.eficiencia);
}

// ---------- Formatação ----------

export const nf = new Intl.NumberFormat("pt-BR");

export function formatDate(date) {
    const [y, m, d] = date.split("-");
    return `${d}/${m}/${y}`;
}

export function formatDateTime(record) {
    return `${formatDate(record.record_date)} ${record.time}`;
}

export function compactUnits(value) {
    if (value >= 1_000_000)
        return `${nf.format(Number((value / 1_000_000).toFixed(2)))} mi un.`;
    if (value >= 1000)
        return `${nf.format(Number((value / 1000).toFixed(1)))} mil un.`;
    return `${nf.format(value)} un.`;
}

export function pct(value, digits = 1) {
    return `${value.toFixed(digits).replace(".", ",")}%`;
}
