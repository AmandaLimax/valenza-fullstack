// Status de linha vindos do banco (tabela status_linha): Operando, Parada e Setup.
const BADGES = {
    Operando: "status-badge status-operando",
    Parada: "status-badge status-parada",
    Setup: "status-badge status-setup",
};

export function statusBadgeClass(status) {
    return BADGES[status] ?? "status-badge";
}

/** Parada e Setup são interrupções e exigem um motivo de parada. */
export function requiresReason(status) {
    return Boolean(status) && status !== "Operando";
}
