from pydantic import BaseModel, Field
from typing import Optional, List, Literal, Any, Dict

class OkResponse(BaseModel):
    ok: bool = True

class CreateAssistantRequest(BaseModel):
    name: str
    description: Optional[str] = None
    scope_type: Literal["session","group","lesson"]
    session_id: Optional[str] = None
    group_id: Optional[str] = None
    lesson_id: Optional[str] = None
    system_prompt: Optional[str] = Field(default="Você é um assistente útil. Responda de forma clara e objetiva.")
    llm_model: str = Field(default="gpt-4o-mini")
    embed_model: str = Field(default="text-embedding-3-small")
    top_k: int = Field(default=8)
    use_reranker: bool = Field(default=False)
    require_context: bool = Field(default=True)
    min_score: float = Field(default=0.2)

class UpdateAssistantRequest(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    system_prompt: Optional[str] = None
    llm_model: Optional[str] = None
    embed_model: Optional[str] = None
    top_k: Optional[int] = None
    use_reranker: Optional[bool] = None
    scope_type: Optional[Literal["session","group","lesson"]] = None
    session_id: Optional[str] = None
    group_id: Optional[str] = None
    lesson_id: Optional[str] = None
    require_context: bool = Field(default=True)
    min_score: float = Field(default=0.2)

class AssistantResponse(BaseModel):
    assistant_id: str
    name: str
    description: Optional[str] = None
    scope_type: str
    session_id: Optional[str] = None
    group_id: Optional[str] = None
    lesson_id: Optional[str] = None
    system_prompt: Optional[str] = None
    llm_model: str
    embed_model: str
    top_k: int
    use_reranker: bool
    status: str
    index_dir: str
    auto_rebuild: bool = False
    last_trained_at: Optional[float] = None
    created_at: float
    updated_at: float
    require_context: bool
    min_score: float
    status: str

class AssistantsListResponse(BaseModel):
    items: List[AssistantResponse]

class CreateConversationRequest(BaseModel):
    title: Optional[str] = None
    system_prompt_override: Optional[str] = None

class MessageModel(BaseModel):
    role: Literal["user","assistant","system"]
    content: str
    sources: Optional[List[Dict[str, Any]]] = None
    created_at: float

class ConversationHeader(BaseModel):
    conversation_id: str
    assistant_id: str
    title: Optional[str] = None
    created_at: float
    updated_at: float

class ConversationResponse(BaseModel):
    conversation_id: str
    assistant_id: str
    title: Optional[str] = None
    system_prompt_override: Optional[str] = None
    created_at: float
    updated_at: float
    messages: List[MessageModel]

class ConversationsListResponse(BaseModel):
    items: List[ConversationHeader]

class TrainResponse(BaseModel):
    assistant_id: str
    status: str

class ChatRequest(BaseModel):
    message: str
    top_k: Optional[int] = None
    temperature: Optional[float] = 0.2
    max_context_messages: Optional[int] = 30
    filters: Optional[dict] = None

class ChatResponse(BaseModel):
    assistant_id: str
    conversation_id: str
    message: dict
