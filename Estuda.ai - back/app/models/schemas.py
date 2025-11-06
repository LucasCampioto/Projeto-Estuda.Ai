
from pydantic import BaseModel
from typing import Optional, List

class OkResponse(BaseModel):
    ok: bool = True

class CreateSessionRequest(BaseModel):
    name: str
    prompt: str
    language: Optional[str] = None

class UpdateSessionRequest(BaseModel):
    name: Optional[str] = None
    prompt: Optional[str] = None
    language: Optional[str] = None

class CreateSessionResponse(BaseModel):
    session_id: str

class SessionSummary(BaseModel):
    session_id: str
    name: str
    prompt: str
    created_at: float
    groups: int = 0

class SessionsListResponse(BaseModel):
    items: List[SessionSummary]

class CreateGroupRequest(BaseModel):
    name: str

class UpdateGroupRequest(BaseModel):
    name: str

class CreateGroupResponse(BaseModel):
    group_id: str

class GroupSummary(BaseModel):
    group_id: str
    name: str
    created_at: float
    lessons: int = 0

class GroupsListResponse(BaseModel):
    items: List[GroupSummary]

class CreateLessonRequest(BaseModel):
    name: str

class UpdateLessonRequest(BaseModel):
    name: str

class CreateLessonResponse(BaseModel):
    lesson_id: str

class LessonStatus(BaseModel):
    lesson_id: str
    running: bool
    seconds_captured: float
    chunks_processed: int

class LessonItem(BaseModel):
    lesson_id: str
    name: str

class LessonListResponse(BaseModel):
    items: List[LessonItem]

class TranscriptResponse(BaseModel):
    lesson_id: str
    transcript: str
    chunks: int

class AnalysisRequest(BaseModel):
    prompt_override: Optional[str] = None

class AnalysisResponse(BaseModel):
    lesson_id: str
    prompt_used: str
    analysis_text: str

class LessonNode(BaseModel):
    lesson_id: str
    name: str
    running: bool
    created_at: float

class GroupNode(BaseModel):
    group_id: str
    name: str
    created_at: float
    lessons: List[LessonNode] = []

class SessionTree(BaseModel):
    session_id: str
    name: str
    created_at: float
    groups: List[GroupNode] = [],
    prompt: str
