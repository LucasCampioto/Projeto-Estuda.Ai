"use client";
import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import DraggableLessonRow from "./DraggableLessonRow";
import LessonCreateForm from "./LessonCreateForm";
import InlineEdit from "./InlineEdit";
import { updateGroup, deleteGroup } from "../lib/api";

export default function DraggableGroupCard({ sessionId, group, onChanged }) {
  const [open, setOpen] = useState(true);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `group-${group.group_id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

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

  const lessonIds = (group.lessons || []).map(l => `lesson-${l.lesson_id}`);

  return (
    <div ref={setNodeRef} style={style} className="card overflow-hidden border border-gray-200">
      <div className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 text-gray-400 hover:text-gray-600 select-none"
            title="Arrastar para reordenar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </div>
          <div 
            className="flex-1 cursor-pointer hover:bg-gray-100 transition-colors rounded px-2 py-1 -mx-2 -my-1"
            onClick={(e) => {
              if (e.target.closest('input') || e.target.closest('button')) return;
              setOpen(!open);
            }}
          >
            <InlineEdit value={group.name} onSave={rename} className="font-bold text-gray-900 text-lg" />
          </div>
        </div>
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
            <SortableContext items={lessonIds} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {group.lessons.map((l) => (
                  <DraggableLessonRow 
                    key={l.lesson_id} 
                    lesson={l} 
                    sessionId={sessionId} 
                    groupId={group.group_id} 
                    onChanged={onChanged} 
                  />
                ))}
              </div>
            </SortableContext>
          ) : (
            <div className="text-sm text-gray-600">Nenhuma aula neste grupo.</div>
          )}
        </div>
      )}
    </div>
  );
}
