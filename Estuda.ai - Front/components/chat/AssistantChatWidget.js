"use client";
import { useEffect, useState } from "react";
import { AssistantsAPI } from "../../lib/api";
import { useAssistantState } from "../../lib/state";
import ChatMessages from "./ChatMessages";
import MessageInput from "./MessageInput";

export default function AssistantChatWidget() {
  const { activeAssistantId, widgetOpen, setWidgetOpen, getConversationId, setConversationId, temperature, setTemperature, top_k, setTopK } = useAssistantState();
  const [assistant, setAssistant] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function loadAssistant() {
      if (!activeAssistantId) { setAssistant(null); setMessages([]); return; }
      try {
        const a = await AssistantsAPI.get(activeAssistantId);
        if (!ignore) setAssistant(a);
      } catch (e) { console.error(e); }
    }
    loadAssistant();
    return () => { ignore = true; };
  }, [activeAssistantId]);

  useEffect(() => {
    if (!widgetOpen || !activeAssistantId) return;
    let ignore = false;
    async function ensureConversation() {
      try {
        let cid = getConversationId(activeAssistantId);
        if (!cid) {
          const c = await AssistantsAPI.createConversation(activeAssistantId, { title: "Chat" });
          cid = c.conversation_id;
          setConversationId(activeAssistantId, cid);
        }
        const full = await AssistantsAPI.getConversation(activeAssistantId, cid);
        if (!ignore) setMessages(full.messages || []);
      } catch (e) { console.error(e); }
    }
    ensureConversation();
    return () => { ignore = true; };
  }, [widgetOpen, activeAssistantId]);

  async function send(text) {
    if (!activeAssistantId) return;
    const cid = getConversationId(activeAssistantId);
    if (!cid) return;
    setSending(true);
    try {
      const resp = await AssistantsAPI.chat(activeAssistantId, cid, { message: text, temperature, top_k });
      setMessages((prev) => [...prev, { role: "user", content: text }, { role: "assistant", content: resp.message.content, sources: resp.message.sources }]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [...prev, { role: "assistant", content: "Erro ao enviar mensagem." }]);
    } finally {
      setSending(false);
    }
  }

  if (!activeAssistantId || !assistant) return null;

  return (
    <>
      {!widgetOpen && (
        <button
          onClick={() => setWidgetOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white shadow-xl flex items-center justify-center transition-colors"
          title={`Falar com ${assistant.name}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
          </svg>
        </button>
      )}

      {widgetOpen && (
        <div className="fixed bottom-6 right-6 w-[380px] max-h-[70vh] rounded-2xl bg-white border border-gray-200 shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
            <div>
              <div className="text-sm text-gray-500">Assistente RAG</div>
              <div className="text-gray-900 font-semibold leading-4">Converse com o assistente sobre suas transcrições</div>
            </div>
            <button onClick={() => setWidgetOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
          </div>
          <div className="p-4 overflow-y-auto flex-1 bg-gray-50">
            <ChatMessages messages={messages} />
          </div>
          <div className="p-4 bg-white border-t border-gray-200">
            <MessageInput
              onSend={send}
              sending={sending}
              temperature={temperature}
              setTemperature={setTemperature}
              top_k={top_k}
              setTopK={setTopK}
            />
          </div>
        </div>
      )}
    </>
  );
}
