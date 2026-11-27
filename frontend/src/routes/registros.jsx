import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { PanelCard, QueryState, useLookups } from "@/components/FilterBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createProductionRecord, deleteProductionRecord, fetchProduction, formatDate, formatDateTime, nf, pct, updateProductionRecord, } from "@/lib/valenza";
import { requiresReason, statusBadgeClass } from "@/lib/status";
import { notifyStatusChange } from "@/lib/notifications";
export const Route = createFileRoute("/registros")({
    head: () => ({
        meta: [
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
            { title: "Registros de produção | Factory Insight Valenza" },
            {
                name: "description",
                content: "Consulte, cadastre, edite e remova os registros de produção das linhas de envasamento da Valenza Industrial.",
            },
            { property: "og:title", content: "Registros de produção | Factory Insight Valenza" },
            {
                property: "og:description",
                content: "Base operacional com manutenção completa dos registros de produção.",
            },
        ],
    }),
    component: RecordsPage,
});
const fieldClass = "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
const PAGE_SIZE = 50;
const emptyForm = {
    date_time: "",
    line_id: "1",
    shift_id: "1",
    status_id: "1",
    reason_id: "",
    planned_units: "",
    produced_units: "",
    available_minutes: "60",
    productive_minutes: "",
    notes: "",
};
function formFromRecord(row) {
    return {
        date_time: row.date_time.slice(0, 16),
        line_id: String(row.line_id),
        shift_id: String(row.shift_id),
        status_id: String(row.status_id),
        reason_id: row.reason_id ? String(row.reason_id) : "",
        planned_units: String(row.planned_units),
        produced_units: String(row.produced_units),
        available_minutes: String(row.available_minutes),
        productive_minutes: String(row.productive_minutes),
        notes: row.notes ?? "",
    };
}
function RecordsPage() {
    const queryClient = useQueryClient();
    const [form, setForm] = useState(emptyForm);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [visible, setVisible] = useState(PAGE_SIZE);
    const query = useQuery({ queryKey: ["production"], queryFn: fetchProduction });
    const { data: lookups } = useLookups();
    const data = query.data ?? [];
    const rows = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term)
            return data;
        return data.filter((row) => [formatDate(row.record_date), row.time, row.line, row.shift, row.status, row.reason ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(term));
    }, [data, search]);
    const selectedStatus = lookups?.statuses.find((s) => String(s.id) === form.status_id)?.nome;
    const needsReason = requiresReason(selectedStatus);
    const invalidate = () => queryClient.invalidateQueries({ queryKey: ["production"] });
    const resetForm = () => {
        setForm(emptyForm);
        setEditing(null);
    };
    const save = useMutation({
        mutationFn: async () => {
            const payload = { ...form, reason_id: needsReason ? form.reason_id : "" };
            return editing
                ? updateProductionRecord(editing.id, payload)
                : createProductionRecord(payload);
        },
        onSuccess: (saved) => {
            if (editing && editing.status !== saved.status) {
                notifyStatusChange(saved, editing.status);
            }
            toast.success(editing ? `Registro #${saved.id} atualizado.` : `Registro #${saved.id} cadastrado.`, {
                description: `Eficiência calculada pela API: ${pct(saved.efficiency_pct)} · perdas: ${nf.format(saved.lost_units)} un.`,
            });
            resetForm();
            invalidate();
        },
        onError: (error) => toast.error(error.message),
    });
    const remove = useMutation({
        mutationFn: deleteProductionRecord,
        onSuccess: () => {
            toast.success("Registro removido.");
            invalidate();
        },
        onError: (error) => toast.error(error.message),
    });
    const startEdit = (row) => {
        setEditing(row);
        setForm(formFromRecord(row));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const confirmDelete = (row) => {
        if (window.confirm(`Excluir o registro de ${formatDateTime(row)} da ${row.line}?`)) {
            remove.mutate(row.id);
        }
    };
    const set = (patch) => setForm({ ...form, ...patch });
    return (<AppShell eyebrow="Base operacional" title="Registros de produção" subtitle="Consulte e mantenha os registros produtivos" search={{ value: search, onChange: (value) => { setSearch(value); setVisible(PAGE_SIZE); } }}>
      <div className="space-y-6">
        <PanelCard title={editing ? `Editar registro #${editing.id}` : "Novo registro de produção"} subtitle="Perdas, tempo de parada, eficiência e utilização são calculados pela API">
          <form className="space-y-4" onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
        }}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <input type="datetime-local" required className={fieldClass} value={form.date_time} onChange={(e) => set({ date_time: e.target.value })} aria-label="Data e hora"/>
              <select className={fieldClass} value={form.line_id} onChange={(e) => set({ line_id: e.target.value })} aria-label="Linha">
                {(lookups?.lines ?? []).map((line) => (<option key={line.id} value={line.id}>{line.nome}</option>))}
              </select>
              <select className={fieldClass} value={form.shift_id} onChange={(e) => set({ shift_id: e.target.value })} aria-label="Turno">
                {(lookups?.shifts ?? []).map((shift) => (<option key={shift.id} value={shift.id}>{shift.nome}</option>))}
              </select>
              <select className={fieldClass} value={form.status_id} onChange={(e) => set({ status_id: e.target.value })} aria-label="Status">
                {(lookups?.statuses ?? []).map((status) => (<option key={status.id} value={status.id}>{status.nome}</option>))}
              </select>
              <Input type="number" required min={1} placeholder="Meta de produção (un.)" className="h-11" value={form.planned_units} onChange={(e) => set({ planned_units: e.target.value })} aria-label="Meta de produção"/>
              <Input type="number" required min={0} placeholder="Produção realizada (un.)" className="h-11" value={form.produced_units} onChange={(e) => set({ produced_units: e.target.value })} aria-label="Produção realizada"/>
              <Input type="number" required min={1} placeholder="Tempo disponível (min)" className="h-11" value={form.available_minutes} onChange={(e) => set({ available_minutes: e.target.value })} aria-label="Tempo disponível"/>
              <Input type="number" required min={0} max={form.available_minutes || undefined} placeholder="Tempo produtivo (min)" className="h-11" value={form.productive_minutes} onChange={(e) => set({ productive_minutes: e.target.value })} aria-label="Tempo produtivo"/>
              <select className={fieldClass} required={needsReason} disabled={!needsReason} value={needsReason ? form.reason_id : ""} onChange={(e) => set({ reason_id: e.target.value })} aria-label="Motivo da parada">
                <option value="">{needsReason ? "Selecione o motivo da parada" : "Sem motivo (linha operando)"}</option>
                {(lookups?.reasons ?? []).map((reason) => (<option key={reason.id} value={reason.id}>{reason.nome}</option>))}
              </select>
              <Input maxLength={255} placeholder="Observação (opcional)" className="h-11 sm:col-span-1 xl:col-span-3" value={form.notes} onChange={(e) => set({ notes: e.target.value })} aria-label="Observação"/>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={save.isPending || !lookups} className="h-11 font-bold">
                {editing ? "Salvar alterações" : "Salvar registro"}
              </Button>
              {editing && (<Button type="button" variant="outline" className="h-11" onClick={resetForm}>
                  Cancelar edição
                </Button>)}
            </div>
          </form>
        </PanelCard>

        <QueryState query={query}/>

        <section className="surface-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-left">
                {["Data/hora", "Linha", "Turno", "Status", "Motivo", "Meta", "Realizado", "Eficiência", "Ações"].map((head) => (<th key={head} className="eyebrow px-5 py-4 text-muted-foreground">
                      {head}
                    </th>))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, visible).map((row) => (<tr key={row.id} className={editing?.id === row.id ? "border-b border-border/70 bg-secondary/60" : "border-b border-border/70 last:border-0"}>
                  <td className="px-5 py-4 whitespace-nowrap">{formatDateTime(row)}</td>
                  <td className="px-5 py-4 font-semibold whitespace-nowrap text-primary-deep">{row.line}</td>
                  <td className="px-5 py-4">{row.shift}</td>
                  <td className="px-5 py-4"><span className={statusBadgeClass(row.status)}>{row.status}</span></td>
                  <td className="px-5 py-4">{row.reason ?? "—"}</td>
                  <td className="px-5 py-4">{nf.format(row.planned_units)}</td>
                  <td className="px-5 py-4">{nf.format(row.produced_units)}</td>
                  <td className="px-5 py-4">{pct(row.efficiency_pct)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button aria-label="Editar" className="text-muted-foreground transition-colors hover:text-primary" onClick={() => startEdit(row)}>
                        <Pencil className="size-4"/>
                      </button>
                      <button aria-label="Excluir" className="text-destructive" onClick={() => confirmDelete(row)}>
                        <Trash2 className="size-4"/>
                      </button>
                    </div>
                  </td>
                </tr>))}
              {query.isSuccess && rows.length === 0 && (<tr>
                  <td colSpan={9} className="px-5 py-8 text-center text-muted-foreground">
                    Nenhum registro encontrado.
                  </td>
                </tr>)}
            </tbody>
          </table>
          {rows.length > visible && (<div className="flex items-center justify-between border-t border-border px-5 py-4 text-sm text-muted-foreground">
              <span>Mostrando {nf.format(visible)} de {nf.format(rows.length)} registros</span>
              <Button type="button" variant="outline" onClick={() => setVisible(visible + PAGE_SIZE)}>
                Mostrar mais {PAGE_SIZE}
              </Button>
            </div>)}
        </section>
      </div>
    </AppShell>);
}
