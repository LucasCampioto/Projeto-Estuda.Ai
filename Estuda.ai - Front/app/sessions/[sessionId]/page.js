
"use client";
import { useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { getSessionTree, updateSession, deleteSession } from "../../../lib/api";
import GroupCreateForm from "../../../components/GroupCreateForm";
import DraggableGroupCard from "../../../components/DraggableGroupCard";
import InlineEdit from "../../../components/InlineEdit";

export default function SessionDetail() {
  const { sessionId } = useParams();
  const router = useRouter();
  const { data: tree, isLoading, mutate } = useSWR(sessionId ? ["/tree", sessionId] : null, () => getSessionTree(sessionId));
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  async function renameSession(newName){
    if (!newName?.trim() || newName === tree?.name) return;
    await updateSession(sessionId, { name: newName }); 
    await mutate();
  }
  
  async function newPrompt(newPrompt){
    if (!newPrompt?.trim() || newPrompt === tree?.prompt) return;
    await updateSession(sessionId, { prompt: newPrompt }); 
    await mutate();
  }
  
  async function removeSession(){
    if (!confirm("Excluir esta sessão e todo o seu conteúdo?")) return;
    await deleteSession(sessionId); 
    router.push("/sessions");
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id || !tree?.groups) return;

    const activeId = active.id.toString();
    const overId = over.id.toString();

    // Verificar se é um grupo sendo arrastado
    if (activeId.startsWith('group-') && overId.startsWith('group-')) {
      const activeIndex = tree.groups.findIndex(g => `group-${g.group_id}` === activeId);
      const overIndex = tree.groups.findIndex(g => `group-${g.group_id}` === overId);
      
      if (activeIndex !== -1 && overIndex !== -1) {
        const newGroups = arrayMove(tree.groups, activeIndex, overIndex);
        // Atualizar estado local imediatamente (sem revalidar)
        mutate({ ...tree, groups: newGroups }, false);
        // TODO: Chamar API para salvar a nova ordem dos grupos quando houver endpoint
      }
    }
    // Verificar se é uma aula sendo arrastada dentro de um grupo
    else if (activeId.startsWith('lesson-') && overId.startsWith('lesson-')) {
      // Extrair lesson_id dos IDs
      const activeLessonId = activeId.replace('lesson-', '');
      const overLessonId = overId.replace('lesson-', '');
      
      // Encontrar qual grupo contém essas aulas
      for (let group of tree.groups) {
        const activeIndex = group.lessons?.findIndex(l => l.lesson_id === activeLessonId);
        const overIndex = group.lessons?.findIndex(l => l.lesson_id === overLessonId);
        
        // Verificar se ambas as aulas estão no mesmo grupo
        if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
          const newLessons = arrayMove(group.lessons, activeIndex, overIndex);
          const newGroups = tree.groups.map(g => 
            g.group_id === group.group_id ? { ...g, lessons: newLessons } : g
          );
          // Atualizar estado local imediatamente (sem revalidar)
          mutate({ ...tree, groups: newGroups }, false);
          // TODO: Chamar API para salvar a nova ordem das aulas quando houver endpoint
          break;
        }
      }
    }
  }
  
  return (
    <div className="container py-6">
      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 flex-1">
            <Link href="/sessions" className="text-gray-600 hover:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </Link>
            <div className="flex-1">
              <InlineEdit 
                value={tree?.name || "Sessão"} 
                onSave={renameSession} 
                className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent" 
              />
            </div>
          </div>
          <button 
            className="btn-danger flex items-center gap-2" 
            onClick={removeSession}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
            Excluir sessão
          </button>
        </div>
        <div className="flex items-start gap-2 mt-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#3B82F6" className="w-5 h-5 flex-shrink-0 mt-0.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
          <InlineEdit 
            value={tree?.prompt || "Essas transcrições são sobre um curso de Agno. Quero que extraia insights e liste os principais pontos da aula e gere um resumo."} 
            onSave={newPrompt} 
            className="text-gray-600 flex-1" 
          />
        </div>
      </div>
      
      <div className="card p-5 mb-4">
        <GroupCreateForm sessionId={sessionId} onCreated={mutate} />
      </div>
      
      {isLoading ? (
        <div className="card p-6 text-gray-600">Carregando…</div>
      ) : (tree?.groups || []).length ? (
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={tree.groups.map(g => `group-${g.group_id}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {tree.groups.map((g) => (
                <DraggableGroupCard key={g.group_id} sessionId={sessionId} group={g} onChanged={mutate} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="card p-6 text-gray-600">Nenhum grupo ainda.</div>
      )}
    </div>
  );
}
