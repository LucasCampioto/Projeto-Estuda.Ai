
"use client";
import { useState } from "react";
import { createSession } from "/lib/api";
export default function HeroCreateSession({ onCreated }) {
  const [name, setName] = useState(""); 
  const [prompt, setPrompt] = useState("Resuma os pontos principais e gere 3 insights acionáveis.");
  const [language, setLanguage] = useState("pt"); 
  const [loading, setLoading] = useState(false);
  
  async function handleSubmit(e){ 
    e.preventDefault(); 
    setLoading(true); 
    try{ 
      const res = await createSession({ name, prompt, language }); 
      onCreated?.(res.session_id); 
      setName(""); 
    }catch(e){ 
      alert(e.message);
    } finally{ 
      setLoading(false);
    } 
  }
  
  return (
    <div className="container py-10 md:py-14">
      <div className="card p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#3B82F6] mb-2">Crie uma nova Sessão</h1>
        <p className="text-gray-600 mb-6 max-w-2xl">Organize suas aulas por Grupos e gere transcrição + análises automaticamente.</p>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da sessão</label>
            <input 
              className="input" 
              placeholder="Ex: Curso de Machine Learning" 
              value={name}
              onChange={e=>setName(e.target.value)} 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Idioma (ex: pt, en)</label>
            <input 
              className="input" 
              placeholder="pt" 
              value={language}
              onChange={e=>setLanguage(e.target.value)} 
            />
          </div>
          <div className="flex items-end">
            <button 
              className="btn-primary w-full flex items-center justify-center gap-2" 
              disabled={loading || !name}
            >
              {loading ? (
                "Criando..."
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Criar sessão
                </>
              )}
            </button>
          </div>
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Prompt base das análises</label>
            <textarea 
              className="textarea" 
              placeholder="Descreva como deseja que as análises sejam realizadas..." 
              value={prompt}
              onChange={e=>setPrompt(e.target.value)} 
            />
          </div>
        </form>
      </div>
    </div>
  );
}
