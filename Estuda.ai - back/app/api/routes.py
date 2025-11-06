
import uuid
from fastapi import APIRouter, HTTPException
from ..models.schemas import *
from ..models.session_state import *
from ..services.pipeline import LessonPipeline
from ..core.config import settings

router=APIRouter()
STORE=SessionStore(settings.data_dir)
LESSON_PIPELINES: dict[str, LessonPipeline]={}

@router.post("/sessions", response_model=CreateSessionResponse)
def create_session(req: CreateSessionRequest):
    sid=str(uuid.uuid4())
    state=SessionState(session_id=sid, name=req.name, prompt=req.prompt, language=req.language or settings.default_language)
    STORE.save_session(state); return CreateSessionResponse(session_id=sid)

@router.get("/sessions", response_model=SessionsListResponse)
def list_sessions():
    items=[]; 
    for s in STORE.list_sessions():
        print(s)
        groups=STORE.list_groups(s.session_id)
        items.append(SessionSummary(session_id=s.session_id, name=s.name, created_at=s.created_at, prompt=s.prompt, groups=len(groups)))
    return SessionsListResponse(items=items)

@router.patch("/sessions/{session_id}", response_model=OkResponse)
def update_session(session_id: str, req: UpdateSessionRequest):
    s=STORE.load_session(session_id)
    if not s: raise HTTPException(404, "Sessão não encontrada")
    if req.name is not None: s.name=req.name
    if req.prompt is not None: s.prompt=req.prompt
    if req.language is not None: s.language=req.language
    STORE.save_session(s); return OkResponse()

@router.delete("/sessions/{session_id}", response_model=OkResponse)
def delete_session(session_id: str):
    ok=STORE.delete_session(session_id)
    if not ok: raise HTTPException(404, "Sessão não encontrada")
    return OkResponse()

@router.get("/sessions/{session_id}/tree", response_model=SessionTree)
def get_session_tree(session_id: str):
    s = STORE.load_session(session_id)
    if not s:
        raise HTTPException(404, "Sessão não encontrada")
    gnodes = []
    # Ordena grupos por created_at
    for g in sorted(STORE.list_groups(session_id), key=lambda g: g.created_at):
        # Ordena aulas por created_at
        lessons = sorted(
            STORE.list_lessons(session_id, g.group_id),
            key=lambda l: l.created_at
        )
        lnodes = [
            LessonNode(
                lesson_id=l.lesson_id,
                name=l.name,
                running=l.running,
                created_at=l.created_at
            )
            for l in lessons
        ]
        gnodes.append(
            GroupNode(
                group_id=g.group_id,
                name=g.name,
                created_at=g.created_at,
                lessons=lnodes
            )
        )
    return SessionTree(
        session_id=s.session_id,
        name=s.name,
        created_at=s.created_at,
        groups=gnodes,
        prompt=s.prompt
    )
# def get_session_tree(session_id: str):
#     s=STORE.load_session(session_id)
#     if not s: raise HTTPException(404,"Sessão não encontrada")
#     gnodes=[]
#     for g in STORE.list_groups(session_id):
#         lnodes=[LessonNode(lesson_id=l.lesson_id, name=l.name, running=l.running, created_at=l.created_at) for l in STORE.list_lessons(session_id, g.group_id)]
#         gnodes.append(GroupNode(group_id=g.group_id, name=g.name, created_at=g.created_at, lessons=lnodes))
#         print('gnodes: ', gnodes)
#     return SessionTree(session_id=s.session_id, name=s.name, created_at=s.created_at, groups=gnodes)

@router.post("/sessions/{session_id}/groups", response_model=CreateGroupResponse)
def create_group(session_id: str, req: CreateGroupRequest):
    if not STORE.load_session(session_id): raise HTTPException(404,"Sessão não encontrada")
    gid=str(uuid.uuid4()); g=GroupState(group_id=gid, session_id=session_id, name=req.name); STORE.save_group(g)
    return CreateGroupResponse(group_id=gid)

@router.get("/sessions/{session_id}/groups", response_model=GroupsListResponse)
def list_groups(session_id: str):
    if not STORE.load_session(session_id): raise HTTPException(404,"Sessão não encontrada")
    items=[GroupSummary(group_id=g.group_id, name=g.name, created_at=g.created_at, lessons=len(STORE.list_lessons(session_id, g.group_id))) for g in STORE.list_groups(session_id)]
    return GroupsListResponse(items=items)

@router.patch("/sessions/{session_id}/groups/{group_id}", response_model=OkResponse)
def update_group(session_id: str, group_id: str, req: UpdateGroupRequest):
    if not STORE.load_session(session_id): raise HTTPException(404,"Sessão não encontrada")
    g=STORE.load_group(session_id, group_id)
    if not g: raise HTTPException(404,"Grupo não encontrado")
    g.name=req.name; STORE.save_group(g); return OkResponse()

@router.delete("/sessions/{session_id}/groups/{group_id}", response_model=OkResponse)
def delete_group(session_id: str, group_id: str):
    for l in STORE.list_lessons(session_id, group_id):
        p=LESSON_PIPELINES.get(l.lesson_id); 
        if p: p.stop()
        if l.lesson_id in LESSON_PIPELINES: del LESSON_PIPELINES[l.lesson_id]
    ok=STORE.delete_group(session_id, group_id)
    if not ok: raise HTTPException(404,"Grupo não encontrado")
    return OkResponse()

@router.post("/sessions/{session_id}/groups/{group_id}/lessons", response_model=CreateLessonResponse)
def create_lesson(session_id: str, group_id: str, req: CreateLessonRequest):
    if not STORE.load_session(session_id): raise HTTPException(404,"Sessão não encontrada")
    if not STORE.load_group(session_id, group_id): raise HTTPException(404,"Grupo não encontrado")
    lid=str(uuid.uuid4()); l=LessonState(lesson_id=lid, group_id=group_id, session_id=session_id, name=req.name); STORE.save_lesson(l)
    return CreateLessonResponse(lesson_id=lid)

@router.patch("/sessions/{session_id}/groups/{group_id}/lessons/{lesson_id}", response_model=OkResponse)
def update_lesson(session_id: str, group_id: str, lesson_id: str, req: UpdateLessonRequest):
    l=STORE.load_lesson(session_id, group_id, lesson_id)
    if not l: raise HTTPException(404,"Aula não encontrada")
    l.name=req.name; STORE.save_lesson(l); return OkResponse()

@router.delete("/sessions/{session_id}/groups/{group_id}/lessons/{lesson_id}", response_model=OkResponse)
def delete_lesson(session_id: str, group_id: str, lesson_id: str):
    p=LESSON_PIPELINES.get(lesson_id); 
    if p: p.stop()
    if lesson_id in LESSON_PIPELINES: del LESSON_PIPELINES[lesson_id]
    ok=STORE.delete_lesson(session_id, group_id, lesson_id)
    if not ok: raise HTTPException(404,"Aula não encontrada")
    return OkResponse()

@router.post("/lessons/{lesson_id}/start", response_model=LessonStatus)
def start_lesson(lesson_id: str):
    sid,gid,l=_find_lesson(lesson_id)
    if not l: raise HTTPException(404,"Aula não encontrada")
    if lesson_id in LESSON_PIPELINES and LESSON_PIPELINES[lesson_id].lesson.running:
        return LessonStatus(lesson_id=lesson_id, running=True, seconds_captured=l.seconds_captured, chunks_processed=l.chunks_processed)
    p=LessonPipeline(l, STORE); LESSON_PIPELINES[lesson_id]=p; p.start()
    return LessonStatus(lesson_id=lesson_id, running=True, seconds_captured=l.seconds_captured, chunks_processed=l.chunks_processed)

@router.post("/lessons/{lesson_id}/stop", response_model=LessonStatus)
def stop_lesson(lesson_id: str):
    sid,gid,l=_find_lesson(lesson_id)
    if not l: raise HTTPException(404,"Aula não encontrada")
    p=LESSON_PIPELINES.get(lesson_id); 
    if p: p.stop()
    sid,gid,l=_find_lesson(lesson_id)
    try:
        s=STORE.load_session(sid); prompt=s.prompt if s else "Analise o conteúdo."
        p=LESSON_PIPELINES.get(lesson_id) or LessonPipeline(l, STORE)
        p.analyze_now(prompt)
    except Exception: pass
    return LessonStatus(lesson_id=lesson_id, running=False, seconds_captured=l.seconds_captured, chunks_processed=l.chunks_processed)

@router.get("/lessons/{lesson_id}/transcript", response_model=TranscriptResponse)
def get_transcript(lesson_id: str):
    sid,gid,l=_find_lesson(lesson_id)
    if not l: raise HTTPException(404,"Aula não encontrada")
    return TranscriptResponse(lesson_id=lesson_id, transcript=l.transcript, chunks=l.chunks_processed)

@router.post("/lessons/{lesson_id}/analyze", response_model=AnalysisResponse)
def analyze(lesson_id: str, req: AnalysisRequest):
    sid,gid,l=_find_lesson(lesson_id)
    if not l: raise HTTPException(404,"Aula não encontrada")
    s=STORE.load_session(sid); prompt=req.prompt_override or (s.prompt if s else "Analise o conteúdo.")
    p=LESSON_PIPELINES.get(lesson_id) or LessonPipeline(l, STORE); LESSON_PIPELINES[lesson_id]=p
    text=p.analyze_now(prompt); return AnalysisResponse(lesson_id=lesson_id, prompt_used=prompt, analysis_text=text)

@router.get("/lessons/{lesson_id}/analysis", response_model=AnalysisResponse)
def get_analysis(lesson_id: str):
    sid,gid,l=_find_lesson(lesson_id)
    if not l: raise HTTPException(404,"Aula não encontrada")
    s=STORE.load_session(sid); prompt=s.prompt if s else ""
    return AnalysisResponse(lesson_id=lesson_id, prompt_used=prompt, analysis_text=l.last_analysis or "")

def _find_lesson(lesson_id:str):
    for s in STORE.list_sessions():
        for g in STORE.list_groups(s.session_id):
            for l in STORE.list_lessons(s.session_id, g.group_id):
                if l.lesson_id==lesson_id: return s.session_id, g.group_id, l
    return None, None, None


@router.get("/sessions/{session_id}/groups/{group_id}/lessons", response_model=LessonListResponse)
def list_lessons(session_id: str, group_id: str):
    # Verifica se o grupo existe (opcional, mas gera 404 mais amigável)
    g = STORE.load_group(session_id, group_id)
    if not g:
        raise HTTPException(status_code=404, detail="Grupo não encontrado")

    # Obtém as aulas do grupo
    # -> use a função do seu store; se o seu STORE não tiver list_lessons,
    #    substitua por como você já lista internamente.
    lessons = STORE.list_lessons(session_id, group_id)

    # Normaliza para o schema (aceita objetos/dicts com id/lesson_id e name)
    items: List[LessonItem] = []
    for l in lessons or []:
        # Suporta tanto objeto quanto dict
        lid = (
            getattr(l, "lesson_id", None)
            or getattr(l, "id", None)
            or (l.get("lesson_id") if isinstance(l, dict) else None)
            or (l.get("id") if isinstance(l, dict) else None)
        )
        lname = (
            getattr(l, "name", None)
            or (l.get("name") if isinstance(l, dict) else None)
        )
        if not lid:
            # Se por algum motivo não houver ID, pula o item
            continue
        items.append(LessonItem(lesson_id=str(lid), name=str(lname or "")))

    return LessonListResponse(items=items)