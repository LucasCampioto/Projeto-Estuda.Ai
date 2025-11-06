"use client";
import { useEffect, useState } from "react";
import { AssistantsAPI } from "../../lib/api";

export default function AssistantConfigModal({ open, onClose, assistant, onSaved }) {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(()=>{
    setForm(assistant ? { ...assistant } : null);
  }, [assistant]);

  if (!open || !form) return null;

  async function handleSave() {
    setBusy(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        system_prompt: form.system_prompt,
        llm_model: form.llm_model,
        embed_model: form.embed_model,
        top_k: form.top_k,
        use_reranker: form.use_reranker,
        require_context: form.require_context,
        min_score: form.min_score,
        scope_type: form.scope_type,
        session_id: form.session_id,
        group_id: form.group_id,
        lesson_id: form.lesson_id,
      };
      await AssistantsAPI.update(form.assistant_id, payload);
      onSaved && onSaved();
      onClose();
    } catch (e) {
      console.error(e);
      alert("Falha ao salvar: " + e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white border border-gray-200 shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-gray-900 font-semibold text-lg">Configurar Assistente</div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Nome">
            <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="input" />
          </Field>
          <Field label="Descrição">
            <input value={form.description||""} onChange={e=>setForm({...form, description:e.target.value})} className="input" />
          </Field>
          <Field label="System Prompt" colSpan={2}>
            <textarea value={form.system_prompt||""} onChange={e=>setForm({...form, system_prompt:e.target.value})} className="textarea" />
          </Field>
          <Field label="LLM Model">
            <input readOnly disabled={true} value={form.llm_model} className="input opacity-60 cursor-not-allowed" />
          </Field>
          <Field label="Embed Model">
            <input readOnly disabled={true} value={form.embed_model} className="input opacity-60 cursor-not-allowed" />
          </Field>
          <Field label="top_k">
            <input type="number" value={form.top_k} onChange={e=>setForm({...form, top_k:parseInt(e.target.value||"8")})} className="input" />
          </Field>
          <Field label="use_reranker">
            <input type="checkbox" checked={!!form.use_reranker} onChange={e=>setForm({...form, use_reranker:e.target.checked})} className="rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]" />
          </Field>
          <Field label="Exigir contexto (require_context)">
            <input type="checkbox" checked={!!form.require_context} onChange={e=>setForm({...form, require_context:e.target.checked})} className="rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]" />
          </Field>
          <Field label="min_score">
            <input type="number" step="0.05" min="0" max="1" value={form.min_score ?? 0.2} onChange={e=>setForm({...form, min_score:parseFloat(e.target.value||"0.2")})} className="input" />
          </Field>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancelar</button>
          <button onClick={handleSave} disabled={busy} className="btn-primary disabled:opacity-50">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, colSpan=1 }){
  return (
    <div className={colSpan===2 ? "col-span-2" : ""}>
      <div className="text-sm font-medium text-gray-700 mb-1">{label}</div>
      {children}
    </div>
  );
}
