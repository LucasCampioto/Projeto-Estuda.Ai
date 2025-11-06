"use client";
import { useEffect, useState } from "react";
import AssistantForm from "../../components/assistants/AssistantForm";
import AssistantCard from "../../components/assistants/AssistantCard";
import AssistantConfigModal from "../../components/assistants/AssistantConfigModal";
import { AssistantsAPI } from "../../lib/api";

export default function AssistantsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [openConfig, setOpenConfig] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const r = await AssistantsAPI.list();
      setItems(r.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  return (
    <div className="container py-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent mb-2">Assistentes</h1>
        <p className="text-gray-600">Crie, treine e gerencie seus assistentes RAG. Escolha o nível de expertise do seu assistente.</p>
        <div
          className="relative inline-block mt-2"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <p className="text-gray-600 cursor-pointer flex items-center gap-1 hover:text-gray-900">
            Tipos de treinamento
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
            </svg>
          </p>
          {showTooltip && (
            <div className="absolute left-0 mt-2 w-80 z-10 bg-white text-gray-900 rounded-lg shadow-xl p-4 border border-gray-200 text-sm">
              <strong>Tipos de treinamento:</strong>
              <p className="mt-1">Escolhe o tipo de treinamento do seu assistente baseado na sua necessidade:</p>
              <ul className="list-disc ml-5 mt-2 space-y-1">
                <li><b>Sessão:</b> Seu assistente será treinando com todo o conteúdo da sua sessão. Isso irá incluir todas as aulas de todos os grupos. </li>
                <li><b>Grupo:</b> O assistente será treinando apenas com as aulas do grupo escolhido. Ideal para criar assistentes especialistas em um certo assunto</li>
                <li><b>Lições/Aulas:</b> Treinamento apenas com o conteúdo daquela aula/lição. Aqui o foco é ser especalista em uma único aprendizado.</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Novo assistente</h2>
        <AssistantForm onCreated={refresh} />
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Assistentes Criados</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="text-gray-600">Carregando...</div>
          ) : items.length === 0 ? (
            <div className="text-gray-600">Nenhum assistente criado ainda.</div>
          ) : (
            items.map(a => (
              <AssistantCard
                key={a.assistant_id}
                assistant={a}
                onChanged={refresh}
                onConfigure={(asst)=>{ setEditing(asst); setOpenConfig(true); }}
              />
            ))
          )}
        </div>
      </div>

      <AssistantConfigModal
        open={openConfig}
        onClose={()=>setOpenConfig(false)}
        assistant={editing}
        onSaved={refresh}
      />
    </div>
  );
}
