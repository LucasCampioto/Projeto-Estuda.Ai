"use client";
import { useEffect, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { startLesson, stopLesson, getTranscript, getAnalysis, updateLesson, deleteLesson } from "../lib/api";
import ReactMarkdown from "react-markdown";
import InlineEdit from "./InlineEdit";

export default function DraggableLessonRow({ lesson, onChanged, sessionId, groupId }) {
  const [open, setOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(lesson.running);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [transcript, setTranscript] = useState(""); 
  const [analysis, setAnalysis] = useState("");

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `lesson-${lesson.lesson_id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  useEffect(()=>{ setIsCapturing(lesson.running); }, [lesson.running]);

  async function ensureData() {
    const [t, a] = await Promise.all([ getTranscript(lesson.lesson_id), getAnalysis(lesson.lesson_id) ]);
    setTranscript(t?.transcript || ""); setAnalysis(a?.analysis_text || "");
  }
  async function toggleOpen(){ const next = !open; setOpen(next); if(next) await ensureData(); }

  async function handlePlay(){ try{ await startLesson(lesson.lesson_id); setIsCapturing(true); setIsAnalyzing(false); onChanged?.(); }catch(e){ alert(e.message);} }
  async function handlePause(){ try{ setIsCapturing(false); setIsAnalyzing(true); await stopLesson(lesson.lesson_id); await ensureData(); setIsAnalyzing(false); onChanged?.(); }catch(e){ setIsAnalyzing(false); alert(e.message);} }

  async function rename(newName){
    if (!newName?.trim() || newName===lesson.name) return;
    await updateLesson(sessionId, groupId, lesson.lesson_id, { name: newName });
    onChanged?.();
  }
  async function remove(){
    if (!confirm("Excluir esta aula? Esta ação é irreversível.")) return;
    await deleteLesson(sessionId, groupId, lesson.lesson_id);
    onChanged?.();
  }

  return (
    <div ref={setNodeRef} style={style} className="border border-gray-200 rounded-xl bg-white">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 text-gray-400 hover:text-gray-600 select-none flex-shrink-0"
            title="Arrastar para reordenar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </div>
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#3B82F6" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 12l3-3m0 0l-3-3m3 3H8.25m6.75-9H8.25a2.25 2.25 0 00-2.25 2.25v12.75a2.25 2.25 0 002.25 2.25h6.75a2.25 2.25 0 002.25-2.25V5.25a2.25 2.25 0 00-2.25-2.25z" />
            </svg>
          </div>
          <div 
            className="flex-1 cursor-pointer hover:bg-gray-50 transition-colors rounded px-2 py-1 -mx-2 -my-1"
            onClick={(e) => {
              if (e.target.closest('button') || e.target.closest('input') || e.target.closest('span.badge') || e.target.closest('[data-drag-handle]')) return;
              toggleOpen();
            }}
          >
            <InlineEdit value={lesson.name} onSave={rename} className="text-left font-medium text-gray-900" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isCapturing ? (
            <span className="badge badge-yellow">Capturando…</span>
          ) : isAnalyzing ? (
            <span className="badge badge-slate">Gerando análise…</span>
          ) : (
            <span className="badge badge-green">Pronto</span>
          )}
          <button 
            className="p-1.5 text-gray-400 hover:text-red-600 transition-colors" 
            onClick={(e) => {
              e.stopPropagation();
              remove();
            }} 
            title="Excluir"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
          </button>
          <button 
            className="p-1.5 text-gray-400 hover:text-green-600 transition-colors" 
            onClick={(e) => {
              e.stopPropagation();
              handlePlay();
            }} 
            disabled={isCapturing} 
            title="Iniciar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
            </svg>
          </button>
          <button 
            className="p-1.5 text-gray-400 hover:text-yellow-600 transition-colors" 
            onClick={(e) => {
              e.stopPropagation();
              handlePause();
            }} 
            disabled={!isCapturing} 
            title="Parar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-200 pt-4">
          <div>
            <div className="text-xl font-medium mb-2 text-gray-900">Transcrição</div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 max-h-72 overflow-auto whitespace-pre-wrap text-sm text-gray-700">
              {transcript || "Sem transcrição."}
            </div>
          </div>
          <div>
            <div className="text-xl font-medium mb-2 text-gray-900">Análise</div>
            {analysis?.trim() ? (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 max-h-72 overflow-auto text-sm text-gray-700">
                <div className="font-semibold mb-2">Principais Pontos da Aula sobre o Agno</div>
                <ReactMarkdown className="prose prose-sm max-w-none">{analysis}</ReactMarkdown>
              </div>
            ) : (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                Sem análise ainda.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

