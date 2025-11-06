
"use client";
import { useState } from "react";
import { createGroup } from "../lib/api";

export default function GroupCreateForm({ sessionId, onCreated }) {
  const [name, setName] = useState(""); 
  const [loading, setLoading] = useState(false);
  
  async function handle(e){ 
    e.preventDefault(); 
    setLoading(true); 
    try{ 
      await createGroup(sessionId, { name }); 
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
        placeholder="Nome do grupo (ex: Introdução)" 
        value={name} 
        onChange={e=>setName(e.target.value)} 
        required 
      />
      <button 
        className="btn-primary flex items-center justify-center gap-2" 
        disabled={loading || !name}
      >
        {loading ? (
          "Criando…"
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Adicionar grupo
          </>
        )}
      </button>
    </form>
  );
}
