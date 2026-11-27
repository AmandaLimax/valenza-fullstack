import { QueryClientProvider } from "@tanstack/react-query";
import { createRootRoute, Outlet, HeadContent, Link } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
export const Route=createRootRoute({component:Root,notFoundComponent:()=> <div className="p-8"><h1>Página não encontrada</h1><Link to="/">Voltar ao painel</Link></div>});
function Root(){const {queryClient}=Route.useRouteContext();return <QueryClientProvider client={queryClient}><HeadContent/><Outlet/><Toaster/></QueryClientProvider>;}
