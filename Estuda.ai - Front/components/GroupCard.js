
"use client";
import { useState } from "react";
import LessonRow from "./LessonRow";
import LessonCreateForm from "./LessonCreateForm";
import InlineEdit from "./InlineEdit";
import { updateGroup, deleteGroup } from "../lib/api";

export default function GroupCard({ sessionId, group, onChanged }) {
  const [open, setOpen] = useState(true);

  async function rename(newName){
    if (!newName?.trim() || newName===group.name) return;
    await updateGroup(sessionId, group.group_id, { name: newName });
    onChanged?.();
  }
  
  async function remove(){
    if (!confirm("Excluir este grupo e TODAS as aulas dentro dele?")) return;
    await deleteGroup(sessionId, group.group_id);
    onChanged?.();
  }

  return (
    <div className="card overflow-hidden border border-gray-200">
      <div 
        className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={(e) => {
          // Não fechar se clicar no botão de excluir ou no inline edit
          if (e.target.closest('button') || e.target.closest('input')) return;
          setOpen(!open);
        }}
      >
        <InlineEdit value={group.name} onSave={rename} className="font-bold text-gray-900 text-lg" />
        <div className="flex items-center gap-2">
          <button 
            className="btn-danger text-sm" 
            onClick={(e) => {
              e.stopPropagation();
              remove();
            }}
          >
            Excluir
          </button>
        </div>
      </div>
      {open && (
        <div className="p-5 space-y-4">
          <LessonCreateForm sessionId={sessionId} groupId={group.group_id} onCreated={onChanged} />
          {(group.lessons || []).length ? (
            <div className="space-y-3">
              {group.lessons.map((l)=> (
                <LessonRow key={l.lesson_id} lesson={l} sessionId={sessionId} groupId={group.group_id} onChanged={onChanged} />
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-600">Nenhuma aula neste grupo.</div>
          )}
        </div>
      )}
    </div>
  );
}
