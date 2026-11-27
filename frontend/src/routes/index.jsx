import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Box, Gauge, PackageX, Target } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, } from "recharts";
import { AppShell } from "@/components/AppShell";
import { FilterBar, KpiCard, PanelCard, QueryState } from "@/components/FilterBar";
import { applyFilters, compactUnits, emptyFilters, fetchProduction, formatDate, formatDateTime, groupBy, nf, pct, productionKpis, sum, } from "@/lib/valenza";
import { statusBadgeClass } from "@/lib/status";
export const Route = createFileRoute("/")({
    head: () => ({
        meta: [
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
            { title: "Visão geral | Factory Insight Valenza" },
            {
                name: "description",
                content: "Indicadores consolidados das linhas de envasamento da Valenza: produção realizada, cumprimento de meta, eficiência e perdas.",
            },
            { property: "og:title", content: "Visão geral | Factory Insight Valenza" },
            {
                property: "og:description",
                content: "Painel consolidado de produção, metas e tempos das linhas de envasamento.",
            },
        ],
    }),
    component: Overview,
});
const DAYS_IN_CHART = 14;
function Overview() {
    const [filters, setFilters] = useState(emptyFilters);
    const query = useQuery({ queryKey: ["production"], queryFn: fetchProduction });
    const data = query.data ?? [];
    const rows = useMemo(() => applyFilters(data, filters), [data, filters]);
    const kpis = useMemo(() => productionKpis(rows), [rows]);
    const byDate = useMemo(() => [...groupBy(rows, (r) => r.record_date).entries()]
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .slice(-DAYS_IN_CHART)
        .map(([date, group]) => ({
        date,
        planejado: sum(group, (r) => r.planned_units),
        realizado: sum(group, (r) => r.produced_units),
    })), [rows]);
    const timeData = [
        { name: "Produtivo", value: kpis.productiveMinutes },
        { name: "Parado", value: kpis.downtimeMinutes },
    ];
    const latest = rows.slice(0, 10);
    return (<AppShell eyebrow="Centro de controle" title="Visão geral" subtitle="Indicadores consolidados das linhas de envasamento" search={{ value: filters.search, onChange: (search) => setFilters({ ...filters, search }) }}>
      <div className="space-y-6">
        <FilterBar value={filters} onChange={setFilters}/>
        <QueryState query={query}/>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard highlight icon={<Box className="size-5"/>} label="Produção realizada" value={compactUnits(kpis.produced)} hint={`${nf.format(kpis.records)} registros consolidados`}/>
          <KpiCard icon={<Target className="size-5"/>} label="Cumprimento da meta" value={pct(kpis.goalPct)} hint={`${compactUnits(kpis.planned)} planejadas`}/>
          <KpiCard icon={<Gauge className="size-5"/>} label="Eficiência média" value={pct(kpis.efficiencyAvg)} hint="Média dos registros no período"/>
          <KpiCard icon={<PackageX className="size-5"/>} label="Perdas totais" value={compactUnits(kpis.losses)} hint="Unidades abaixo da meta no período"/>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
          <PanelCard title="Planejado x realizado" subtitle={`Unidades por dia (últimos ${DAYS_IN_CHART} dias do período filtrado)`}>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byDate}>
                  <CartesianGrid stroke="var(--border)" vertical={false}/>
                  <XAxis dataKey="date" tickFormatter={(d) => formatDate(d).slice(0, 5)} tickLine={false} axisLine={false} fontSize={12}/>
                  <YAxis tickLine={false} axisLine={false} fontSize={12}/>
                  <Tooltip labelFormatter={formatDate} formatter={(value) => nf.format(value)}/>
                  <Legend />
                  <Bar dataKey="planejado" name="Planejado" fill="var(--chart-1)" radius={2}/>
                  <Bar dataKey="realizado" name="Realizado" fill="var(--chart-2)" radius={2}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PanelCard>

          <PanelCard title="Utilização do tempo" subtitle="Tempo produtivo x tempo parado">
            <div className="relative h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={timeData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={1}>
                    <Cell fill="var(--chart-2)"/>
                    <Cell fill="var(--muted)"/>
                  </Pie>
                  <Tooltip formatter={(value) => `${nf.format(value)} min`}/>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
                <span className="text-3xl font-bold text-primary-deep">
                  {pct(kpis.productivePct)}
                </span>
                <span className="text-sm text-muted-foreground">produtivo</span>
              </div>
            </div>
          </PanelCard>
        </div>

        <PanelCard title="Últimos registros" subtitle="Situação mais recente das linhas de envasamento">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/60 text-left">
                  {["Data/hora", "Linha", "Turno", "Realizado / Meta", "Eficiência", "Status"].map((head) => (<th key={head} className="eyebrow px-5 py-4 text-muted-foreground">
                      {head}
                    </th>))}
                </tr>
              </thead>
              <tbody>
                {latest.map((row) => (<tr key={row.id} className="border-b border-border/70 last:border-0">
                    <td className="px-5 py-4">{formatDateTime(row)}</td>
                    <td className="px-5 py-4 font-semibold text-primary-deep">{row.line}</td>
                    <td className="px-5 py-4">{row.shift}</td>
                    <td className="px-5 py-4">
                      {nf.format(row.produced_units)} / {nf.format(row.planned_units)}
                    </td>
                    <td className="px-5 py-4">{pct(row.efficiency_pct)}</td>
                    <td className="px-5 py-4">
                      <span className={statusBadgeClass(row.status)}>{row.status}</span>
                    </td>
                  </tr>))}
                {query.isSuccess && latest.length === 0 && (<tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">
                      Nenhum registro encontrado.
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </PanelCard>
      </div>
    </AppShell>);
}
