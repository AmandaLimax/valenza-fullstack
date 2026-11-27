import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, } from "recharts";
import { AppShell } from "@/components/AppShell";
import { FilterBar, PanelCard, QueryState } from "@/components/FilterBar";
import { applyFilters, comparison, emptyFilters, fetchProduction, nf, pct, } from "@/lib/valenza";
export const Route = createFileRoute("/producao")({
    head: () => ({
        meta: [
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
            { title: "Análise de produção | Factory Insight Valenza" },
            {
                name: "description",
                content: "Compare metas, linhas e turnos das linhas de envasamento e veja o ranking de desempenho produtivo da Valenza.",
            },
            { property: "og:title", content: "Análise de produção | Factory Insight Valenza" },
            {
                property: "og:description",
                content: "Comparativos de produtividade por linha e por turno com ranking de desempenho.",
            },
        ],
    }),
    component: ProductionPage,
});
function ProductionPage() {
    const [filters, setFilters] = useState(emptyFilters);
    const query = useQuery({ queryKey: ["production"], queryFn: fetchProduction });
    const data = query.data ?? [];
    const rows = useMemo(() => applyFilters(data, filters), [data, filters]);
    const byLine = useMemo(() => comparison(rows, (r) => r.line), [rows]);
    const byShift = useMemo(() => comparison(rows, (r) => r.shift), [rows]);
    return (<AppShell eyebrow="Eficiência operacional" title="Análise de produção" subtitle="Compare metas, linhas e turnos em profundidade" search={{ value: filters.search, onChange: (search) => setFilters({ ...filters, search }) }}>
      <div className="space-y-6">
        <FilterBar value={filters} onChange={setFilters}/>
        <QueryState query={query}/>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <PanelCard title="Produção por linha" subtitle="Planejado x realizado por linha">
            <ComparisonChart data={[...byLine].sort((a, b) => a.name.localeCompare(b.name))}/>
          </PanelCard>
          <PanelCard title="Produção por turno" subtitle="Planejado x realizado por turno">
            <ComparisonChart data={[...byShift].sort((a, b) => a.name.localeCompare(b.name))}/>
          </PanelCard>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <PanelCard title="Desempenho por linha" subtitle="Ordenado pela eficiência média">
            <RankingTable label="Linha" rows={byLine}/>
          </PanelCard>
          <PanelCard title="Desempenho por turno" subtitle="Ordenado pela eficiência média">
            <RankingTable label="Turno" rows={byShift}/>
          </PanelCard>
        </div>
      </div>
    </AppShell>);
}
function axisUnits(value) {
    if (value >= 1_000_000)
        return `${(value / 1_000_000).toFixed(1).replace(".", ",")} mi`;
    if (value >= 1000)
        return `${Math.round(value / 1000)} mil`;
    return String(value);
}
function ComparisonChart({ data }) {
    return (<div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="var(--border)" vertical={false}/>
          <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12}/>
          <YAxis tickLine={false} axisLine={false} fontSize={12} width={56} tickFormatter={axisUnits}/>
          <Tooltip formatter={(value) => nf.format(value)}/>
          <Legend />
          <Bar dataKey="planejado" name="Planejado" fill="var(--chart-1)" radius={2}/>
          <Bar dataKey="realizado" name="Realizado" fill="var(--chart-2)" radius={2}/>
        </BarChart>
      </ResponsiveContainer>
    </div>);
}
function RankingTable({ label, rows }) {
    return (<div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="eyebrow py-3 pr-4 text-muted-foreground">Pos.</th>
            <th className="eyebrow py-3 pr-4 text-muted-foreground">{label}</th>
            <th className="eyebrow py-3 pr-4 text-muted-foreground">Planejado</th>
            <th className="eyebrow py-3 pr-4 text-muted-foreground">Realizado</th>
            <th className="eyebrow py-3 pr-4 text-muted-foreground">% da meta</th>
            <th className="eyebrow py-3 text-muted-foreground">Eficiência</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (<tr key={row.name} className="border-b border-border/70 last:border-0">
              <td className="py-3.5 pr-4 text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </td>
              <td className="py-3.5 pr-4 font-semibold whitespace-nowrap text-primary-deep">{row.name}</td>
              <td className="py-3.5 pr-4">{nf.format(row.planejado)}</td>
              <td className="py-3.5 pr-4">{nf.format(row.realizado)}</td>
              <td className="py-3.5 pr-4">{pct(row.resultado)}</td>
              <td className="py-3.5">
                <span className={row.eficiencia >= 85
                ? "rounded-md bg-secondary px-2 py-1 text-xs font-bold text-primary"
                : "rounded-md bg-warning/20 px-2 py-1 text-xs font-bold text-warning-foreground"}>
                  {pct(row.eficiencia)}
                </span>
              </td>
            </tr>))}
          {rows.length === 0 && (<tr>
              <td colSpan={6} className="py-6 text-center text-muted-foreground">
                Nenhum registro para os filtros selecionados.
              </td>
            </tr>)}
        </tbody>
      </table>
    </div>);
}
