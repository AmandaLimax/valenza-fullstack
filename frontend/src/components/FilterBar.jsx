import { useQuery } from "@tanstack/react-query";
import { fetchLookups } from "@/lib/valenza";
const fieldClass = "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Listas de apoio (linhas, turnos, status, motivos) carregadas uma vez da API. */
export function useLookups() {
    return useQuery({ queryKey: ["lookups"], queryFn: fetchLookups, staleTime: Infinity });
}

/**
 * Barra de filtros. O quinto filtro muda conforme a tela:
 * extra="status" (visão geral e produção) ou extra="reason" (paradas e perdas).
 */
export function FilterBar({ value, onChange, extra = "status" }) {
    const { data: lookups } = useLookups();
    const set = (patch) => onChange({ ...value, ...patch });
    const lines = lookups?.lines ?? [];
    const shifts = lookups?.shifts ?? [];
    const extraOptions = extra === "reason" ? lookups?.reasons ?? [] : lookups?.statuses ?? [];
    return (<section className="surface-card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
      <label className="block text-sm">
        <span className="mb-2 block font-medium text-foreground">Início</span>
        <input type="date" className={fieldClass} value={value.start} onChange={(e) => set({ start: e.target.value })}/>
      </label>
      <label className="block text-sm">
        <span className="mb-2 block font-medium text-foreground">Fim</span>
        <input type="date" className={fieldClass} value={value.end} onChange={(e) => set({ end: e.target.value })}/>
      </label>
      <label className="block text-sm">
        <span className="mb-2 block font-medium text-foreground">Linha</span>
        <select className={fieldClass} value={value.line} onChange={(e) => set({ line: e.target.value })}>
          <option value="todas">Todas</option>
          {lines.map((line) => (<option key={line.id} value={line.nome}>{line.nome}</option>))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-2 block font-medium text-foreground">Turno</span>
        <select className={fieldClass} value={value.shift} onChange={(e) => set({ shift: e.target.value })}>
          <option value="todos">Todos</option>
          {shifts.map((shift) => (<option key={shift.id} value={shift.nome}>{shift.nome}</option>))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-2 block font-medium text-foreground">{extra === "reason" ? "Motivo" : "Status"}</span>
        <select className={fieldClass} value={value[extra]} onChange={(e) => set({ [extra]: e.target.value })}>
          <option value="todos">Todos</option>
          {extraOptions.map((item) => (<option key={item.id} value={item.nome}>{item.nome}</option>))}
        </select>
      </label>
    </section>);
}

/** Mensagens de carregamento e de erro de conexão com a API. */
export function QueryState({ query }) {
    if (query.isPending)
        return <p className="surface-card p-5 text-sm text-muted-foreground">Carregando dados da API…</p>;
    if (query.isError)
        return (<div className="surface-card border-l-4 border-destructive p-5 text-sm">
        <p className="font-semibold text-destructive">Não foi possível carregar os dados.</p>
        <p className="mt-1 text-muted-foreground">{query.error.message}</p>
      </div>);
    return null;
}

export function KpiCard({ label, value, hint, icon, highlight = false, }) {
    return (<article className={highlight
            ? "rounded-2xl bg-primary-deep p-5 text-primary-foreground shadow-[var(--shadow-card)]"
            : "surface-card p-5"}>
      <span className={highlight
            ? "flex size-11 items-center justify-center rounded-xl bg-primary-foreground/12 text-accent"
            : "flex size-11 items-center justify-center rounded-xl bg-secondary text-primary"}>
        {icon}
      </span>
      <p className={highlight
            ? "eyebrow mt-6 text-primary-foreground/75"
            : "eyebrow mt-6 text-muted-foreground"}>
        {label}
      </p>
      <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
      <p className={highlight
            ? "mt-2 text-xs text-primary-foreground/70"
            : "mt-2 text-xs text-muted-foreground"}>
        {hint}
      </p>
    </article>);
}
export function PanelCard({ title, subtitle, children, className = "", }) {
    return (<section className={`surface-card p-6 ${className}`}>
      <h2 className="text-lg font-bold text-primary-deep">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-5">{children}</div>
    </section>);
}
