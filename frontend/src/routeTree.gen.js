// Rotas em JavaScript; sem geração de TypeScript.
import { Route as root } from "./routes/__root.jsx";
import { Route as overview } from "./routes/index.jsx";
import { Route as auth } from "./routes/auth.jsx";
import { Route as production } from "./routes/producao.jsx";
import { Route as downtime } from "./routes/paradas.jsx";
import { Route as records } from "./routes/registros.jsx";
const entries=[["/",overview],["/auth",auth],["/producao",production],["/paradas",downtime],["/registros",records]];
export const routeTree=root.addChildren(entries.map(([path,route])=>route.update({id:path,path,getParentRoute:()=>root})));
