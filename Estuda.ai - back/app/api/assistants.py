from fastapi import APIRouter, HTTPException
from typing import Optional, List
from ..models.assistant_schemas import (
    CreateAssistantRequest, AssistantResponse, AssistantsListResponse,
    UpdateAssistantRequest, OkResponse, TrainResponse,
    CreateConversationRequest, ConversationHeader, ConversationsListResponse,
    ConversationResponse, ChatRequest, ChatResponse
)
from ..models.assistant_store import AssistantStore
from ..models.session_state import SessionStore
from ..core.config import settings
from ..services.assistant_index import build_index_for_assistant, ensure_index_ready, retrieve_context
from ..services.oai_chat import chat_complete

router = APIRouter(prefix="/assistants", tags=["assistants"])

ASTORE = AssistantStore(settings.data_dir)
SSTORE = SessionStore(settings.data_dir)

@router.post("", response_model=AssistantResponse)
def create_assistant(req: CreateAssistantRequest):
    if req.scope_type not in {"session","group","lesson"}:
        raise HTTPException(400, "scope_type inválido")
    if req.scope_type == "session" and not req.session_id:
        raise HTTPException(400, "session_id é obrigatório para scope_type=session")
    if req.scope_type == "group" and (not req.session_id or not req.group_id):
        raise HTTPException(400, "session_id e group_id são obrigatórios para scope_type=group")
    if req.scope_type == "lesson" and (not req.session_id or not req.group_id or not req.lesson_id):
        raise HTTPException(400, "session_id, group_id e lesson_id são obrigatórios para scope_type=lesson")

    a = ASTORE.create(
        name=req.name,
        description=req.description,
        scope_type=req.scope_type,
        session_id=req.session_id,
        group_id=req.group_id,
        lesson_id=req.lesson_id,
        system_prompt=req.system_prompt,
        llm_model=req.llm_model,
        embed_model=req.embed_model,
        top_k=req.top_k,
        use_reranker=req.use_reranker,
        auto_rebuild=False,
    )
    return AssistantResponse.model_validate(a)

@router.get("", response_model=AssistantsListResponse)
def list_assistants():
    items = [AssistantResponse.model_validate(a) for a in ASTORE.list_all()]
    return AssistantsListResponse(items=items)

@router.get("/{assistant_id}", response_model=AssistantResponse)
def get_assistant(assistant_id: str):
    a = ASTORE.load(assistant_id)
    if not a: raise HTTPException(404, "Assistente não encontrado")
    return AssistantResponse.model_validate(a)

@router.patch("/{assistant_id}", response_model=OkResponse)
def update_assistant(assistant_id: str, req: UpdateAssistantRequest):
    a = ASTORE.load(assistant_id)
    if not a: raise HTTPException(404, "Assistente não encontrado")
    for k, v in req.model_dump(exclude_unset=True).items():
        a[k] = v
    ASTORE.save(a); return OkResponse()

@router.delete("/{assistant_id}", response_model=OkResponse)
def delete_assistant(assistant_id: str):
    ok = ASTORE.delete(assistant_id)
    if not ok: raise HTTPException(404, "Assistente não encontrado")
    return OkResponse()

@router.post("/{assistant_id}/train", response_model=TrainResponse)
def train_assistant(assistant_id: str):
    a = ASTORE.load(assistant_id)
    if not a: raise HTTPException(404, "Assistente não encontrado")
    a["status"] = "training"; ASTORE.save(a)
    try:
        build_index_for_assistant(a, ASTORE, SSTORE)
        a["status"] = "ready"
        from time import time as _now
        a["last_trained_at"] = _now()
        ASTORE.save(a)
        return TrainResponse(assistant_id=assistant_id, status="ready")
    except Exception as e:
        a["status"] = "error"; ASTORE.save(a)
        raise HTTPException(500, f"Falha ao treinar: {e}")

@router.post("/{assistant_id}/conversations", response_model=ConversationResponse)
def create_conversation(assistant_id: str, req: CreateConversationRequest):
    a = ASTORE.load(assistant_id)
    if not a: raise HTTPException(404, "Assistente não encontrado")
    c = ASTORE.create_conversation(assistant_id, req.title, req.system_prompt_override)
    return ConversationResponse.model_validate(c)

@router.get("/{assistant_id}/conversations", response_model=ConversationsListResponse)
def list_conversations(assistant_id: str):
    a = ASTORE.load(assistant_id)
    if not a: raise HTTPException(404, "Assistente não encontrado")
    items = [ConversationHeader.model_validate(c) for c in ASTORE.list_conversations(assistant_id)]
    return ConversationsListResponse(items=items)

@router.get("/{assistant_id}/conversations/{conversation_id}", response_model=ConversationResponse)
def get_conversation(assistant_id: str, conversation_id: str):
    c = ASTORE.load_conversation(assistant_id, conversation_id)
    if not c: raise HTTPException(404, "Conversa não encontrada")
    return ConversationResponse.model_validate(c)

@router.delete("/{assistant_id}/conversations/{conversation_id}", response_model=OkResponse)
def delete_conversation(assistant_id: str, conversation_id: str):
    ok = ASTORE.delete_conversation(assistant_id, conversation_id)
    if not ok: raise HTTPException(404, "Conversa não encontrada")
    return OkResponse()

# @router.post("/{assistant_id}/conversations/{conversation_id}/chat", response_model=ChatResponse)
# def chat(assistant_id: str, conversation_id: str, req: ChatRequest):
    a = ASTORE.load(assistant_id)
    if not a: raise HTTPException(404, "Assistente não encontrado")
    conv = ASTORE.load_conversation(assistant_id, conversation_id)
    if not conv: raise HTTPException(404, "Conversa não encontrada")

    ensure_index_ready(a)

    top_k = req.top_k or a.get("top_k", 8)
    nodes = retrieve_context(a, req.message, top_k=top_k)

    ASTORE.append_message(assistant_id, conversation_id, role="user", content=req.message)

    system_prompt = (conv.get("system_prompt_override") or a.get("system_prompt") or
                     "Você é um assistente útil. Responda com base no CONTEXTO quando aplicável.")

    max_ctx = req.max_context_messages or 30
    history = conv.get("messages", [])[-max_ctx:] if conv.get("messages") else []

    context_lines = []
    sources_payload = []
    for i, n in enumerate(nodes):
        meta = n.metadata or {}
        lesson = meta.get("lesson_name") or meta.get("lesson_id","")
        source_type = meta.get("source_type","")
        text = n.get_text()
        score = getattr(n, "score", None)
        context_lines.append(f"[{i+1}] ({source_type}) {lesson}\n{text}")
        sources_payload.append({
            "lesson_id": meta.get("lesson_id"),
            "lesson_name": lesson,
            "source_type": source_type,
            "text_snippet": text[:500],
            "score": float(score) if score is not None else None
        })
    context_block = "CONTEXTO (trechos relevantes):\n" + "\n\n".join(context_lines) if context_lines else "CONTEXTO: (nenhum trecho relevante encontrado)"

    messages = [{"role":"system","content": system_prompt + "\n\nUse o CONTEXTO abaixo quando for relevante. Se não houver, responda com base no seu conhecimento geral, deixando claro as limitações."}]
    for m in history:
        if m["role"] in ("user","assistant","system"):
            messages.append({"role": m["role"], "content": m["content"]})
    messages.append({"role": "system", "content": context_block})
    messages.append({"role": "user", "content": req.message})

    response_text = chat_complete(messages, model=a.get("llm_model","gpt-4o-mini"), temperature=req.temperature or 0.2)

    ASTORE.append_message(assistant_id, conversation_id, role="assistant", content=response_text, sources=sources_payload)

    return ChatResponse(
        assistant_id=assistant_id,
        conversation_id=conversation_id,
        message={ "role":"assistant", "content": response_text, "sources": sources_payload }
    )

@router.post("/{assistant_id}/conversations/{conversation_id}/chat", response_model=ChatResponse)
def chat(assistant_id: str, conversation_id: str, req: ChatRequest):
    a = ASTORE.load(assistant_id)
    if not a:
        raise HTTPException(404, "Assistente não encontrado")

    conv = ASTORE.load_conversation(assistant_id, conversation_id)
    if not conv:
        raise HTTPException(404, "Conversa não encontrada")

    ensure_index_ready(a)

    # --- Parâmetros de busca/rigidez
    top_k = req.top_k or a.get("top_k", 8)
    require_context = bool(a.get("require_context", True))
    min_score = float(a.get("min_score", 0.2))

    # Retrieval
    nodes = retrieve_context(a, req.message, top_k=top_k)

    # Registra a fala do usuário no histórico
    ASTORE.append_message(assistant_id, conversation_id, role="user", content=req.message)

    # Filtra nós por score mínimo (quando score não existir, tratamos como 1.0 para não descartar por falta de score)
    filtered = []
    for n in nodes:
        score = getattr(n, "score", None)
        s = float(score) if score is not None else 1.0
        if s >= min_score:
            filtered.append((n, s))

    # Se exigir contexto e nenhum trecho passou no filtro -> NÃO chamar LLM
    if require_context and not filtered:
        fallback = "Não encontrei informações relevantes na sua base para responder a essa pergunta."
        ASTORE.append_message(assistant_id, conversation_id, role="assistant", content=fallback, sources=[])
        return ChatResponse(
            assistant_id=assistant_id,
            conversation_id=conversation_id,
            message={"role": "assistant", "content": fallback, "sources": []}
        )

    # Monta contexto e payload de fontes (com os filtrados; se vazio e require_context=False, seguimos mesmo assim)
    context_lines = []
    sources_payload = []
    for i, (n, s) in enumerate(filtered):
        meta = n.metadata or {}
        lesson = meta.get("lesson_name") or meta.get("lesson_id", "")
        source_type = meta.get("source_type", "")
        text = n.get_text()
        context_lines.append(f"[{i+1}] ({source_type}) {lesson}\n{text}")
        sources_payload.append({
            "lesson_id": meta.get("lesson_id"),
            "lesson_name": lesson,
            "source_type": source_type,
            "text_snippet": text[:500],
            "score": float(s)
        })

    context_block = (
        "CONTEXTO (trechos relevantes):\n" + "\n\n".join(context_lines)
        if context_lines else
        "CONTEXTO: (nenhum trecho relevante encontrado)"
    )

    # Prompt do sistema: reforça que deve responder SOMENTE com o contexto
    system_prompt = (
        conv.get("system_prompt_override")
        or a.get("system_prompt")
        or "Você é um assistente útil."
    )

    guardrails = (
        "\n\nREGRAS IMPORTANTES:\n"
        "1) Responda SOMENTE usando o CONTEXTO fornecido.\n"
        "2) Se o CONTEXTO não contiver a resposta, diga explicitamente que a base não possui a informação.\n"
        "3) Seja conciso e, quando se referir a trechos, cite os índices [n]."
    )

    # resgata histórico recente
    max_ctx = req.max_context_messages or 30
    history = conv.get("messages", [])[-max_ctx:] if conv.get("messages") else []

    messages = [{"role": "system", "content": system_prompt + guardrails}]
    for m in history:
        if m["role"] in ("user", "assistant", "system"):
            messages.append({"role": m["role"], "content": m["content"]})
    messages.append({"role": "system", "content": context_block})
    messages.append({"role": "user", "content": req.message})

    # Temperatura: se require_context=True, deixe bem baixa (determinístico)
    temperature = req.temperature if req.temperature is not None else (0.0 if require_context else 0.2)

    response_text = chat_complete(
        messages,
        model=a.get("llm_model", "gpt-4o-mini"),
        temperature=temperature
    )

    ASTORE.append_message(
        assistant_id, conversation_id,
        role="assistant", content=response_text, sources=sources_payload
    )

    return ChatResponse(
        assistant_id=assistant_id,
        conversation_id=conversation_id,
        message={"role": "assistant", "content": response_text, "sources": sources_payload}
    )