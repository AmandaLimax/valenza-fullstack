import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogIn, Mail, Lock, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { localAuth } from "@/lib/local-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export const Route = createFileRoute("/auth")({
    head: () => ({
        meta: [
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
            { title: "Acesso | Factory Insight Valenza" },
            {
                name: "description",
                content: "Entre no Factory Insight da Valenza Industrial para acompanhar produção, metas e paradas das linhas de envasamento.",
            },
            { property: "og:title", content: "Acesso | Factory Insight Valenza" },
            {
                property: "og:description",
                content: "Autenticação do painel industrial de envasamento de bebidas lácteas.",
            },
        ],
    }),
    component: AuthPage,
});
function AuthPage() {
    const navigate = useNavigate();
    const [mode, setMode] = useState("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        localAuth.getSession().then(({ data }) => {
            if (data.session)
                navigate({ to: "/" });
        });
    }, [navigate]);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            if (mode === "signup") {
                if (password !== confirm) {
                    toast.error("As senhas não coincidem.");
                    return;
                }
                const { error } = await localAuth.signUp({
                    email,
                    password,
                    options: { emailRedirectTo: window.location.origin },
                });
                if (error)
                    throw error;
                toast.success("Conta criada. Você já pode acessar o painel.");
                navigate({ to: "/" });
            }
            else {
                const { error } = await localAuth.signInWithPassword({ email, password });
                if (error)
                    throw error;
                navigate({ to: "/" });
            }
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Não foi possível autenticar.");
        }
        finally {
            setLoading(false);
        }
    };
    const handleGoogle = async () => {
        toast.info("O acesso com Google precisa ser conectado a um serviço de autenticação.");
    };
    const isSignup = mode === "signup";
    return (<div className="auth-backdrop flex min-h-screen items-center justify-center px-4 py-14">
      <div className="w-full max-w-lg text-center">
        <p className="eyebrow text-accent">Factory Insight • Valenza</p>
        <span className="mt-6 inline-flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          {isSignup ? <UserPlus className="size-8"/> : <LogIn className="size-8"/>}
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-primary-foreground">
          {isSignup ? "Crie sua conta" : "Bem-vindo ao Valenza Industrial"}
        </h1>
        <p className="mt-2 text-base text-primary-foreground/75">
          {isSignup ? "Comece a acompanhar a produção" : "Acesse o sistema da nossa empresa"}
        </p>

        <div className="mt-8 rounded-2xl bg-card p-7 text-left shadow-[var(--shadow-card)]">
          <Button type="button" variant="outline" className="h-13 w-full text-base font-bold" onClick={handleGoogle}>
            <GoogleMark />
            Continuar com Google
          </Button>

          <div className="my-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-border"/>
            <span className="text-sm text-muted-foreground">ou</span>
            <span className="h-px flex-1 bg-border"/>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">Email</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"/>
                <Input type="email" required autoComplete="email" placeholder="you@example.com" className="h-13 pl-10" value={email} onChange={(e) => setEmail(e.target.value)}/>
              </span>
            </label>

            <label className="block">
              <span className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">Senha</span>
                {!isSignup && (<button type="button" className="text-sm font-medium text-primary hover:underline" onClick={async () => {
                if (!email) {
                    toast.error("Informe seu email para recuperar a senha.");
                    return;
                }
                const { error } = await localAuth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin,
                });
                toast[error ? "error" : "success"](error ? error.message : "Esta versão local não envia emails de recuperação.");
            }}>
                    Esqueceu a senha?
                  </button>)}
              </span>
              <span className="relative block">
                <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"/>
                <Input type="password" required minLength={6} autoComplete={isSignup ? "new-password" : "current-password"} placeholder="••••••••" className="h-13 pl-10" value={password} onChange={(e) => setPassword(e.target.value)}/>
              </span>
            </label>

            {isSignup && (<label className="block">
                <span className="mb-2 block text-sm font-bold text-foreground">
                  Confirmar senha
                </span>
                <span className="relative block">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"/>
                  <Input type="password" required minLength={6} autoComplete="new-password" placeholder="••••••••" className="h-13 pl-10" value={confirm} onChange={(e) => setConfirm(e.target.value)}/>
                </span>
              </label>)}

            <Button type="submit" disabled={loading} className="h-13 w-full text-base font-bold">
              {loading ? "Processando…" : isSignup ? "Criar conta" : "Entrar"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-sm text-primary-foreground/80">
          {isSignup ? "Já possui uma conta? " : "Ainda não possui uma conta? "}
          <button type="button" className="font-semibold text-accent hover:underline" onClick={() => setMode(isSignup ? "login" : "signup")}>
            {isSignup ? "Entrar" : "Criar conta"}
          </button>
        </p>
      </div>
    </div>);
}
function GoogleMark() {
    return (<svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.2-2.2H12v4.2h6.6c-.1 1.1-.8 2.8-2.4 3.9l-.1.1 3.5 2.7.2.1c2.2-2 3.7-5 3.7-8.8Z"/>
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.7-2.9c-1 .7-2.3 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5l-.1.1-3.6 2.8-.1.2C3.4 21.3 7.4 24 12 24Z"/>
      <path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4l-.1-.2-3.7-2.8-.1.1C.5 8.3 0 10.1 0 12s.5 3.7 1.4 5.3l3.9-2.9Z"/>
      <path fill="#EA4335" d="M12 4.7c2.2 0 3.7.9 4.6 1.7l3.3-3.2C17.9 1.2 15.2 0 12 0 7.4 0 3.4 2.7 1.4 6.7l3.9 3c1-2.9 3.6-5 6.7-5Z"/>
    </svg>);
}
