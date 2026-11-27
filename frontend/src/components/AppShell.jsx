import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, Clock, Database, Factory, LayoutGrid, LineChart, LogOut, Menu, Search, X, } from "lucide-react";
import { toast } from "sonner";
import { localAuth } from "@/lib/local-auth";
import { Input } from "@/components/ui/input";
import { markAllRead, readNotifications } from "@/lib/notifications";
const NAV = [
    { to: "/", label: "Visão geral", icon: LayoutGrid },
    { to: "/producao", label: "Produção", icon: LineChart },
    { to: "/paradas", label: "Paradas e perdas", icon: Clock },
    { to: "/registros", label: "Registros", icon: Database },
];
function SidebarContent({ pathname, onNavigate, onLogout }) {
    return (<>
      <div>
        <div className="flex items-center gap-3 px-2">
          <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Factory className="size-6"/>
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold">Factory Insight</span>
            <span className="block text-xs text-sidebar-foreground/70">Valenza Industrial</span>
          </span>
        </div>
        <nav className="mt-8 space-y-1.5">
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (<Link key={item.to} to={item.to} onClick={onNavigate} className={active
                    ? "flex items-center gap-3 rounded-xl bg-sidebar-primary px-4 py-3 text-sm font-semibold text-sidebar-primary-foreground"
                    : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent"}>
                <item.icon className="size-5"/>
                {item.label}
              </Link>);
        })}
        </nav>
      </div>
      <button onClick={onLogout} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent">
        <LogOut className="size-5"/>
        Sair
      </button>
    </>);
}
export function AppShell({ eyebrow, title, subtitle, children, search }) {
    const navigate = useNavigate();
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    const [email, setEmail] = useState(null);
    const [ready, setReady] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [bellOpen, setBellOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    useEffect(() => {
        const { data: sub } = localAuth.onAuthStateChange((_event, session) => {
            setEmail(session?.user.email ?? null);
            if (!session)
                navigate({ to: "/auth" });
        });
        localAuth.getSession().then(({ data }) => {
            setEmail(data.session?.user.email ?? null);
            setReady(true);
            if (!data.session)
                navigate({ to: "/auth" });
        });
        return () => sub.subscription.unsubscribe();
    }, [navigate]);
    useEffect(() => {
        const refresh = () => setNotifications(readNotifications());
        refresh();
        window.addEventListener("valenza-notifications", refresh);
        return () => window.removeEventListener("valenza-notifications", refresh);
    }, [bellOpen]);
    const initials = (email ?? "VI").slice(0, 2).toUpperCase();
    const unread = notifications.filter((item) => !item.read).length;
    const handleLogout = async () => {
        setMenuOpen(false);
        await localAuth.signOut();
        toast.success("Sessão encerrada com segurança. Até logo!");
        navigate({ to: "/auth" });
    };
    const toggleBell = () => {
        setBellOpen((open) => {
            const next = !open;
            if (next) {
                markAllRead();
                setNotifications(readNotifications());
            }
            return next;
        });
    };
    return (<div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex">
        <SidebarContent pathname={pathname} onLogout={handleLogout}/>
      </aside>

      {menuOpen && (<div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Fechar menu" className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)}/>
          <aside className="absolute top-0 left-0 flex h-full w-64 flex-col justify-between bg-sidebar px-4 py-6 text-sidebar-foreground shadow-xl">
            <button aria-label="Fechar menu" onClick={() => setMenuOpen(false)} className="absolute top-4 right-4 text-sidebar-foreground/70">
              <X className="size-5"/>
            </button>
            <SidebarContent pathname={pathname} onNavigate={() => setMenuOpen(false)} onLogout={handleLogout}/>
          </aside>
        </div>)}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border bg-card px-6 py-6 lg:px-10">
          <div className="flex items-center gap-4">
            <button aria-label="Abrir menu" onClick={() => setMenuOpen(true)} className="flex size-11 items-center justify-center rounded-xl border border-border text-muted-foreground lg:hidden">
              <Menu className="size-5"/>
            </button>
            <div>
              <p className="eyebrow text-primary">{eyebrow}</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-primary-deep">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {search && (<div className="relative hidden md:block">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"/>
                <Input value={search.value} onChange={(e) => search.onChange(e.target.value)} placeholder="Pesquisar dados" className="w-64 pl-9" aria-label="Pesquisar dados"/>
              </div>)}
            <div className="relative">
              <button aria-label="Notificações" onClick={toggleBell} className="relative flex size-11 items-center justify-center rounded-xl border border-border text-muted-foreground">
                <Bell className="size-5"/>
                {unread > 0 && (<span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                    {unread}
                  </span>)}
              </button>
              {bellOpen && (<div className="surface-card absolute right-0 z-40 mt-2 w-80 p-4">
                  <p className="eyebrow text-muted-foreground">Notificações</p>
                  <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 && (<li className="text-sm text-muted-foreground">Nenhuma notificação por aqui.</li>)}
                    {notifications.map((item) => (<li key={item.id} className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                        <p>{item.message}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(item.at).toLocaleString("pt-BR")}
                        </p>
                      </li>))}
                  </ul>
                </div>)}
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-foreground">
              {initials}
            </span>
          </div>
        </header>
        <main className="flex-1 px-6 py-6 lg:px-10">
          {ready ? children : <p className="text-sm text-muted-foreground">Carregando dados…</p>}
        </main>
      </div>
    </div>);
}
