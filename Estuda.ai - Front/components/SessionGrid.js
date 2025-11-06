
"use client";
import useSWR from "swr";
import Link from "next/link";
import { listSessions } from "../lib/api";
export default function SessionGrid() {
  const { data: sessions, isLoading } = useSWR("/sessions", listSessions);
  
  if (isLoading) return (
    <div className="container py-6">
      <div className="card p-6 text-gray-600">Carregando sessões…</div>
    </div>
  );
  
  if (!sessions?.items?.length) return (
    <div className="container py-6">
      <div className="card p-6 text-gray-600">Nenhuma sessão criada. Use o formulário acima.</div>
    </div>
  );
  
  return (
    <div className="container py-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Sessões Recentes</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions.items.map((s)=> (
          <Link 
            key={s.session_id} 
            href={`/sessions/${s.session_id}`} 
            className="card p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#3B82F6" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9h6a2.25 2.25 0 012.25 2.25v.75m-8.5-3H4.5A2.25 2.25 0 002.25 9v.75m8.5 3v6a2.25 2.25 0 01-2.25 2.25H4.5A2.25 2.25 0 012.25 18v-6m8.5 3h6a2.25 2.25 0 002.25-2.25V9A2.25 2.25 0 0018 6.75h-6m-1.5 0V5.25A2.25 2.25 0 009 3H6a2.25 2.25 0 00-2.25 2.25v1.5m9 0h.75" />
                  </svg>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-lg font-semibold text-gray-900 truncate">{s.name}</div>
                <div className="text-sm text-gray-600 mt-1">Grupos: {s.groups || 0}</div>
              </div>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 text-[#3B82F6] font-medium hover:text-[#2563EB]">
              Abrir sessão →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
