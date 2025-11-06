"use client";
import { useEffect, useState } from "react";
import { AssistantsAPI } from "../../../lib/api";
import { useAssistantState } from "../../../lib/state";
import ChatMessages from "../../../components/chat/ChatMessages";
import MessageInput from "../../../components/chat/MessageInput";
import Link from "next/link";

export default function AssistantDetail({ params }) {
  const assistantId = params.assistantId;
  const { getConversationId, setConversationId, temperature, setTemperature, top_k, setTopK } = useAssistantState();

  const [assistant, setAssistant] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    let ignore=false;
    (async ()=>{
      try {
        const a = await AssistantsAPI.get(assistantId);
        if (ignore) return;
        setAssistant(a);

        let cid = getConversationId(assistantId);
        if (!cid) {
          const c = await AssistantsAPI.createConversation(assistantId, { title: "Chat" });
          cid = c.conversation_id;
          setConversationId(assistantId, cid);
        }
        const full = await AssistantsAPI.getConversation(assistantId, cid);
        if (!ignore) setMessages(full.messages || []);
      } catch(e) {
        console.error(e);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return ()=>{ ignore=true; };
  }, [assistantId]);

  async function send(text) {
    const cid = getConversationId(assistantId);
    if (!cid) return;
    setSending(true);
    try{
      const resp = await AssistantsAPI.chat(assistantId, cid, { message: text, temperature, top_k });
      setMessages(prev => [...prev, { role: "user", content: text }, { role: "assistant", content: resp.message.content, sources: resp.message.sources }]);
    }catch(e){
      console.error(e);
      setMessages(prev => [...prev, { role: "assistant", content: "Erro ao enviar mensagem." }]);
    }finally{
      setSending(false);
    }
  }

  if (loading) return <div className="p-6 text-neutral-400">Carregando...</div>;
  if (!assistant) return <div className="p-6 text-neutral-400">Assistente não encontrado.</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-purple-600 text-white flex items-center justify-center text-xl">A</div>
          <div>
            <h1 className="text-2xl font-semibold text-white">{assistant.name}</h1>
            <div className="text-neutral-400 text-sm">Escopo: {assistant.scope_type} · Status: {assistant.status}</div>
          </div>
        </div>
        <Link href="/assistants" className="text-purple-400 underline">Voltar</Link>
      </div>

      <div className="mt-6 rounded-2xl bg-[#0b0b12] border border-neutral-800 p-4">
        <div className="h-[55vh] overflow-y-auto">
          <ChatMessages messages={messages} />
        </div>
        <div className="mt-3">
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
    </div>
  );
}
