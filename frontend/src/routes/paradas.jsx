import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { AlertCircle, Box, Timer } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, } from "recharts";
import { AppShell } from "@/components/AppShell";
import { FilterBar, KpiCard, PanelCard, QueryState } from "@/components/FilterBar";
import { applyFilters, compactUnits, downtimeRecords, emptyFilters, fetchProduction, formatDateTime, groupBy, nf, sum, } from "@/lib/valenza";
import { statusBadgeClass } from "@/lib/status";
export const Route = createFileRoute("/paradas")({
    head: () => ({
        meta: [
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
            { title: "Paradas e perdas | Factory Insight Valenza" },
            {
                name: "description",
                content: "Identifique causas e impactos das interrupções nas linhas de envasamento: tempo parado, produção perdida e ocorrências.",
            },
            { property: "og:title", content: "Paradas e perdas | Factory Insight Valenza" },
            {
                property: "og:description",
                content: "Diagnóstico de perdas por motivo de parada, linha e turno.",
            },
        ],
    }),
    component: DowntimePage,
});
const TABLE_LIMIT = 100;
function DowntimePage() {
    const [filters, setFilters] = useState(emptyFilters);
    const query = useQuery({ queryKey: ["production"], queryFn: fetchProduction });
    const data = query.data ?? [];
    const rows = useMemo(() => downtimeRecords(applyFilters(data, filters)), [data, filters]);
    const minutes = sum(rows, (r) => r.downtime_minutes);
    const lost = sum(rows, (r) => r.lost_units);
    const byReason = useMemo(() => [...groupBy(rows, (r) => r.reason).entries()]
        .map(([reason, group]) => ({ reason, minutos: sum(group, (r) => r.downtime_minutes) }))
        .sort((a, b) => b.minutos - a.minutos), [rows]);
    return (<AppShell eyebrow="Diagnóstico de perdas" title="Paradas e perdas" subtitle="Identifique causas e impactos das interrupções" search={{ value: filters.search, onChange: (search) => setFilters({ ...filters, search }) }}>
      <div className="space-y-6">
        <FilterBar value={filters} onChange={setFilters} extra="reason"/>
        <QueryState query={query}/>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <KpiCard highlight icon={<Timer className="size-5"/>} label="Tempo parado" value={`${nf.format(minutes)} min`} hint={`${(minutes / 60).toFixed(1).replace(".", ",")} horas acumuladas`}/>
          <KpiCard icon={<Box className="size-5"/>} label="Perdas nas interrupções" value={compactUnits(lost)} hint="Unidades abaixo da meta nesses registros"/>
          <KpiCard icon={<AlertCircle className="size-5"/>} label="Ocorrências" value={nf.format(rows.length)} hint="Registros com status Parada ou Setup"/>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1.4fr]">
          <PanelCard title="Motivos de parada" subtitle="Minutos parados por motivo">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byReason} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid stroke="var(--border)" horizontal={false}/>
                  <XAxis type="number" tickLine={false} axisLine={false} fontSize={12}/>
                  <YAxis type="category" dataKey="reason" width={140} tickLine={false} axisLine={false} fontSize={12}/>
                  <Tooltip formatter={(value) => `${nf.format(value)} min`}/>
                  <Bar dataKey="minutos" name="Minutos parados" fill="var(--chart-2)" radius={2}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PanelCard>

          <PanelCard title="Registros de perdas" subtitle={rows.length > TABLE_LIMIT ? `${TABLE_LIMIT} ocorrências mais recentes de ${nf.format(rows.length)}` : "Detalhamento das ocorrências no período"}>
            <div className="max-h-96 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    {["Data/hora", "Linha", "Turno", "Status", "Motivo", "Tempo", "Perda"].map((head) => (<th key={head} className="eyebrow py-3 pr-4 text-muted-foreground">
                        {head}
                      </th>))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, TABLE_LIMIT).map((row) => (<tr key={row.id} className="border-b border-border/70 last:border-0">
                      <td className="py-3.5 pr-4 whitespace-nowrap">{formatDateTime(row)}</td>
                      <td className="py-3.5 pr-4 font-semibold whitespace-nowrap text-primary-deep">{row.line}</td>
                      <td className="py-3.5 pr-4">{row.shift}</td>
                      <td className="py-3.5 pr-4"><span className={statusBadgeClass(row.status)}>{row.status}</span></td>
                      <td className="py-3.5 pr-4">{row.reason}</td>
                      <td className="py-3.5 pr-4">{row.downtime_minutes} min</td>
                      <td className="py-3.5 font-semibold text-destructive">
                        {nf.format(row.lost_units)} un.
                      </td>
                    </tr>))}
                  {query.isSuccess && rows.length === 0 && (<tr>
                      <td colSpan={7} className="py-6 text-center text-muted-foreground">
                        Nenhuma parada encontrada para os filtros selecionados.
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </PanelCard>
        </div>
      </div>
    </AppShell>);
}
