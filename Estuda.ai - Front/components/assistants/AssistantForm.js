"use client";
import { useEffect, useState } from "react";
import { AssistantsAPI, listSessions, listGroups, listLessons } from "../../lib/api";

export default function AssistantForm({ onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [scope, setScope] = useState("session");
  const [sessionId, setSessionId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [lessonId, setLessonId] = useState("");

  const [sessions, setSessions] = useState([]);
  const [groups, setGroups] = useState([]);
  const [lessons, setLessons] = useState([]);

  const [systemPrompt, setSystemPrompt] = useState("Você é um assistente útil. Responda de forma clara e objetiva.");
  const [llmModel, setLlmModel] = useState("gpt-4o-mini");
  const [embedModel, setEmbedModel] = useState("text-embedding-3-small");
  const [topK, setTopK] = useState(8);
  const [requireContext, setRequireContext] = useState(true);
  const [minScore, setMinScore] = useState(0.2);

  useEffect(()=>{
    (async ()=>{
      try{
        const s = await listSessions();
        setSessions(s.items || s || []);
      }catch(e){ console.error(e); }
    })();
  }, []);

  useEffect(()=>{
    if (!sessionId) { setGroups([]); setGroupId(""); return; }
    (async ()=>{
      try{
        const g = await listGroups(sessionId);
        setGroups(g.items || g || []);
      }catch(e){ console.error(e); }
    })();
  }, [sessionId]);

  useEffect(()=>{
    if (!sessionId || !groupId) { setLessons([]); setLessonId(""); return; }
    (async ()=>{
      try{
        const l = await listLessons(sessionId, groupId);
        setLessons(l.items || l || []);
      }catch(e){ console.error(e); }
    })();
  }, [sessionId, groupId]);

  async function handleCreate(e){
    e.preventDefault();
    const payload = {
      name, description,
      scope_type: scope,
      session_id: sessionId || undefined,
      group_id: scope !== "session" ? groupId || undefined : undefined,
      lesson_id: scope === "lesson" ? lessonId || undefined : undefined,
      system_prompt: systemPrompt,
      llm_model: llmModel,
      embed_model: embedModel,
      top_k: Number(topK),
      require_context: requireContext,
      min_score: Number(minScore),
    };
    const created = await AssistantsAPI.create(payload);
    if (onCreated) onCreated(created);
    setName(""); setDescription(""); setSystemPrompt("Você é um assistente útil. Responda de forma clara e objetiva.");
    setLlmModel("gpt-4o-mini"); setEmbedModel("text-embedding-3-small"); setTopK(8);
  }

  return (
    <form onSubmit={handleCreate} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
          <input 
            className="input" 
            placeholder="Ex: Assistente de Python" 
            value={name} 
            onChange={e=>setName(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
          <input 
            className="input" 
            placeholder="Breve descrição" 
            value={description} 
            onChange={e=>setDescription(e.target.value)} 
          />
        </div>
      </div>
      
      <div className="pt-4 border-t border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-4">Treine seu assistente de acordo com sua necessidade</label>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Escopo</label>
            <select 
              className="input"
              value={scope} 
              onChange={e=>setScope(e.target.value)}
            >
              <option value="session">Sessão</option>
              <option value="group">Grupo</option>
              <option value="lesson">Lição/Aula</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sessão</label>
            <select 
              className="input"
              value={sessionId} 
              onChange={e=>setSessionId(e.target.value)} 
              disabled={sessions.length===0}
            >
              <option value="">Selecione...</option>
              {sessions.map(s => <option key={s.session_id || s.id} value={s.session_id || s.id}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Grupo</label>
            <select 
              className="input"
              value={groupId} 
              onChange={e=>setGroupId(e.target.value)} 
              disabled={scope==="session" || groups.length===0}
            >
              <option value="">Selecione...</option>
              {groups.map(g => <option key={g.group_id || g.id} value={g.group_id || g.id}>{g.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lição/Aula</label>
            <select 
              className="input"
              value={lessonId} 
              onChange={e=>setLessonId(e.target.value)} 
              disabled={scope!=="lesson" || lessons.length===0}
            >
              <option value="">Selecione...</option>
              {lessons.map(l => <option key={l.lesson_id || l.id} value={l.lesson_id || l.id}>{l.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Modelo LLM</label>
            <input 
              readOnly 
              disabled={true} 
              className="input opacity-60 cursor-not-allowed" 
              value={llmModel} 
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Instruções para seu Assistente</label>
        <textarea 
          className="textarea" 
          value={systemPrompt} 
          onChange={e=>setSystemPrompt(e.target.value)} 
        />
      </div>

      <button type="submit" className="btn-primary">
        Criar assistente
      </button>
    </form>
  );
}
