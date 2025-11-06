import { create } from "zustand";

export const useAssistantState = create((set, get) => ({
  activeAssistantId: typeof window !== "undefined" ? (localStorage.getItem("activeAssistantId") || null) : null,
  widgetOpen: false,
  conversations: typeof window !== "undefined" ? JSON.parse(localStorage.getItem("conversations") || "{}") : {},
  temperature: typeof window !== "undefined" ? parseFloat(localStorage.getItem("chat_temperature") || "0.2") : 0.2,
  top_k: typeof window !== "undefined" ? parseInt(localStorage.getItem("chat_top_k") || "8") : 8,

  setActiveAssistant(id) {
    set({ activeAssistantId: id });
    if (typeof window !== "undefined") localStorage.setItem("activeAssistantId", id || "");
  },
  setWidgetOpen(open) { set({ widgetOpen: open }); },
  setConversationId(assistantId, conversationId) {
    const updated = { ...(get().conversations || {}), [assistantId]: conversationId };
    set({ conversations: updated });
    if (typeof window !== "undefined") localStorage.setItem("conversations", JSON.stringify(updated));
  },
  getConversationId(assistantId) {
    return (get().conversations || {})[assistantId] || null;
  },
  setTemperature(t) {
    set({ temperature: t });
    if (typeof window !== "undefined") localStorage.setItem("chat_temperature", String(t));
  },
  setTopK(k) {
    set({ top_k: k });
    if (typeof window !== "undefined") localStorage.setItem("chat_top_k", String(k));
  },
}));
