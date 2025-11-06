
"use client";
import { useState } from "react";
import { createLesson } from "../lib/api";

export default function LessonCreateForm({ sessionId, groupId, onCreated }) {
  const [name, setName] = useState(""); 
  const [loading, setLoading] = useState(false);
  
  async function handle(e){ 
    e.preventDefault(); 
    setLoading(true); 
    try{ 
      await createLesson(sessionId, groupId, { name }); 
      setName(""); 
      onCreated?.(); 
    }catch(e){ 
      alert(e.message);
    } finally{ 
      setLoading(false);
    } 
  }
  
  return (
    <form onSubmit={handle} className="grid md:grid-cols-[1fr_auto] gap-2">
      <input 
        className="input" 
        placeholder="Nome da aula (ex: Aula 1)" 
        value={name} 
        onChange={e=>setName(e.target.value)} 
        required 
      />
      <button 
        className="btn-ghost" 
        disabled={loading || !name}
      >
        {loading ? "Criando…" : "Adicionar aula"}
      </button>
    </form>
  );
}
