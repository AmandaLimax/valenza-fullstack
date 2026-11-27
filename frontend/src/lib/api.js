// Cliente HTTP da API REST (backend Java/Spring Boot).
// O endereço vem da variável VITE_API_URL (arquivo .env). Sem ela, usa o backend local.
const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
export const API_URL = (env.VITE_API_URL || "http://localhost:8080/api").replace(/\/$/, "");

async function request(path, options = {}) {
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
        });
    }
    catch {
        throw new Error(`Não foi possível conectar à API (${API_URL}). Verifique se o backend está em execução.`);
    }
    if (response.status === 204)
        return null;
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        const details = body?.detalhes?.length ? ` ${body.detalhes.join("; ")}` : "";
        throw new Error(`${body?.mensagem ?? `Erro ${response.status} na API.`}${details}`);
    }
    return body;
}

export const api = {
    get: (path) => request(path),
    post: (path, data) => request(path, { method: "POST", body: JSON.stringify(data) }),
    put: (path, data) => request(path, { method: "PUT", body: JSON.stringify(data) }),
    delete: (path) => request(path, { method: "DELETE" }),
};
