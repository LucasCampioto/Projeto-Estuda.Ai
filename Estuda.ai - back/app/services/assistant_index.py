from __future__ import annotations
from typing import List
from pathlib import Path
from ..models.session_state import SessionStore, LessonState
from ..core.config import settings

from llama_index.core import VectorStoreIndex, Document, StorageContext, load_index_from_storage, Settings
from llama_index.core.node_parser import SentenceSplitter
from llama_index.llms.openai import OpenAI as LIOpenAI
from llama_index.embeddings.openai import OpenAIEmbedding

def _collect_documents_for_assistant(assistant: dict, sstore: SessionStore) -> List[Document]:
    scope = assistant.get("scope_type")
    session_id = assistant.get("session_id")
    group_id = assistant.get("group_id")
    lesson_id = assistant.get("lesson_id")
    docs: List[Document] = []

    def add_lesson_docs(l: LessonState):
        if l.transcript:
            docs.append(Document(
                text=l.transcript,
                metadata={"source_type":"transcript","session_id":l.session_id,"group_id":l.group_id,"lesson_id":l.lesson_id,"lesson_name":l.name},
                doc_id=f"{l.lesson_id}-transcript"
            ))
        if l.last_analysis:
            docs.append(Document(
                text=l.last_analysis,
                metadata={"source_type":"analysis","session_id":l.session_id,"group_id":l.group_id,"lesson_id":l.lesson_id,"lesson_name":l.name},
                doc_id=f"{l.lesson_id}-analysis"
            ))

    if scope == "session" and session_id:
        for g in sstore.list_groups(session_id):
            for l in sstore.list_lessons(session_id, g.group_id):
                add_lesson_docs(l)
    elif scope == "group" and session_id and group_id:
        for l in sstore.list_lessons(session_id, group_id):
            add_lesson_docs(l)
    elif scope == "lesson" and session_id and group_id and lesson_id:
        l = sstore.load_lesson(session_id, group_id, lesson_id)
        if l: add_lesson_docs(l)

    return docs

def build_index_for_assistant(assistant: dict, astore, sstore: SessionStore):
    Settings.embed_model = OpenAIEmbedding(model=assistant.get("embed_model","text-embedding-3-small"))
    Settings.llm = LIOpenAI(model=assistant.get("llm_model","gpt-4o-mini"))
    docs = _collect_documents_for_assistant(assistant, sstore)
    splitter = SentenceSplitter(chunk_size=800, chunk_overlap=120)
    nodes = splitter.get_nodes_from_documents(docs)
    index_dir = Path(assistant["index_dir"]); index_dir.mkdir(parents=True, exist_ok=True)
    index = VectorStoreIndex(nodes); index.storage_context.persist(persist_dir=str(index_dir))

def _load_index(persist_dir: str) -> VectorStoreIndex:
    storage = StorageContext.from_defaults(persist_dir=persist_dir)
    return load_index_from_storage(storage)

def ensure_index_ready(assistant: dict):
    p = Path(assistant["index_dir"])
    if not p.exists() or not any(p.iterdir()):
        raise ValueError("Índice não treinado ainda. Chame /assistants/{id}/train.")

def retrieve_context(assistant: dict, query: str, top_k: int = 8):
    ensure_index_ready(assistant)
    Settings.embed_model = OpenAIEmbedding(model=assistant.get("embed_model","text-embedding-3-small"))
    Settings.llm = LIOpenAI(model=assistant.get("llm_model","gpt-4o-mini"))
    idx = _load_index(assistant["index_dir"])
    retriever = idx.as_retriever(similarity_top_k=top_k)
    return retriever.retrieve(query)
