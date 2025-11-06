"use client";
import { useState } from "react";
import Link from "next/link";
import { AssistantsAPI } from "../../lib/api";
import { useAssistantState } from "../../lib/state";

export default function AssistantCard({ assistant, onChanged, onConfigure }) {
  const { activeAssistantId, setActiveAssistant } = useAssistantState();
  const [busy, setBusy] = useState(false);

  async function handleTrain() {
    setBusy(true);
    try { await AssistantsAPI.train(assistant.assistant_id); onChanged && onChanged(); }
    catch(e){ console.error(e); alert("Falha ao treinar: " + e.message); }
    finally { setBusy(false); }
  }

  async function handleDelete() {
    if (!confirm("Remover este assistente?")) return;
    setBusy(true);
    try { await AssistantsAPI.remove(assistant.assistant_id); onChanged && onChanged(); }
    catch(e){ console.error(e); alert("Falha ao deletar: " + e.message); }
    finally { setBusy(false); }
  }

  const active = activeAssistantId === assistant.assistant_id;

  return (
    <div className="card p-4 flex items-start gap-3">
      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
        <span className="text-[#3B82F6] font-semibold text-lg">A</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold text-gray-900 truncate">{assistant.name}</div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button 
              onClick={()=>onConfigure && onConfigure(assistant)} 
              className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              title="Configurar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.559.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.894.149c-.424.07-.764.383-.929.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.398.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.165-.397-.506-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.773-.773a1.125 1.125 0 0 1 1.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            </button>
            <button 
              onClick={handleTrain} 
              disabled={busy} 
              className="px-3 py-2 rounded-lg bg-blue-100 text-[#3B82F6] hover:bg-blue-200 disabled:opacity-50 transition-colors flex items-center gap-1"
              title="Treinar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
              </svg>
              Abrir
            </button>
            <button 
              onClick={handleDelete} 
              disabled={busy} 
              className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-50 transition-colors"
              title="Excluir"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
        <div className="text-sm text-gray-600 mb-3">
          Escopo: {assistant.scope_type} · Status: {assistant.status} · top_k: {assistant.top_k}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={active}
              onChange={(e)=> setActiveAssistant(e.target.checked ? assistant.assistant_id : null) }
              className="rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]"
            />
            Usar no widget
          </label>
          <Link href={`/assistants/${assistant.assistant_id}`} className="text-sm text-[#3B82F6] hover:underline">
            Abrir
          </Link>
        </div>
      </div>
    </div>
  );
}
