// Notificações simples: ficam salvas no navegador e aparecem no sino do topo.
import { toast } from "sonner";
const key = "valenza-frontend-v1:notifications";
const MAX_ITEMS = 20;
export function readNotifications() {
    try {
        const items = JSON.parse(localStorage.getItem(key) ?? "[]");
        return Array.isArray(items) ? items : [];
    }
    catch {
        return [];
    }
}
function write(items) {
    localStorage.setItem(key, JSON.stringify(items.slice(0, MAX_ITEMS)));
}
export function addNotification(message) {
    const items = readNotifications();
    items.unshift({ id: crypto.randomUUID(), message, at: new Date().toISOString(), read: false });
    write(items);
    if (typeof window !== "undefined")
        window.dispatchEvent(new Event("valenza-notifications"));
}
export function markAllRead() {
    write(readNotifications().map((item) => ({ ...item, read: true })));
}
export function unreadCount() {
    return readNotifications().filter((item) => !item.read).length;
}
export function notifyStatusChange(record, previousStatus) {
    const message = `Status da ${record.line} em ${record.record_date.split("-").reverse().join("/")} ${record.time} alterado de ${previousStatus} para ${record.status}.`;
    addNotification(message);
    toast.info("Status atualizado", { description: message });
}
