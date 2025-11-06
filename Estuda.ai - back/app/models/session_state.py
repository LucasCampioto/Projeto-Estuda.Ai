
from dataclasses import dataclass, field
from typing import Optional
from pathlib import Path
import json, time, shutil

@dataclass
class SessionState:
    session_id: str
    name: str
    prompt: str
    language: Optional[str] = None
    created_at: float = field(default_factory=lambda: time.time())
    running: bool = False
    transcript: str = ""
    chunks_processed: int = 0
    seconds_captured: float = 0.0
    last_analysis: Optional[str] = None

@dataclass
class GroupState:
    group_id: str
    session_id: str
    name: str
    created_at: float = field(default_factory=lambda: time.time())

@dataclass
class LessonState:
    lesson_id: str
    group_id: str
    session_id: str
    name: str
    running: bool = False
    transcript: str = ""
    chunks_processed: int = 0
    seconds_captured: float = 0.0
    last_analysis: Optional[str] = None
    created_at: float = field(default_factory=lambda: time.time())

class SessionStore:
    def __init__(self, base_dir: str):
        self.base = Path(base_dir) / "sessions"
        self.base.mkdir(parents=True, exist_ok=True)

    def session_dir(self, sid: str) -> Path:
        p = self.base / sid; p.mkdir(parents=True, exist_ok=True); return p
    def groups_dir(self, sid: str) -> Path:
        p = self.session_dir(sid) / "groups"; p.mkdir(parents=True, exist_ok=True); return p
    def group_dir(self, sid: str, gid: str) -> Path:
        p = self.groups_dir(sid) / gid; p.mkdir(parents=True, exist_ok=True); return p
    def lessons_dir(self, sid: str, gid: str) -> Path:
        p = self.group_dir(sid, gid) / "lessons"; p.mkdir(parents=True, exist_ok=True); return p
    def lesson_dir(self, sid: str, gid: str, lid: str) -> Path:
        p = self.lessons_dir(sid, gid) / lid; p.mkdir(parents=True, exist_ok=True); return p

    def save_session(self, s: SessionState):
        sd = self.session_dir(s.session_id)
        (sd / "session.json").write_text(json.dumps(s.__dict__, ensure_ascii=False, indent=2), encoding="utf-8")
    def load_session(self, sid: str):
        p = self.session_dir(sid) / "session.json"
        if not p.exists(): return None
        d = json.loads(p.read_text(encoding="utf-8"))
        s = SessionState(session_id=d["session_id"], name=d.get("name",""), prompt=d.get("prompt",""), language=d.get("language"))
        s.created_at = d.get("created_at", s.created_at); s.running=d.get("running", False)
        s.transcript=d.get("transcript",""); s.chunks_processed=d.get("chunks_processed",0)
        s.seconds_captured=d.get("seconds_captured",0.0); s.last_analysis=d.get("last_analysis")
        return s
    def list_sessions(self):
        items=[]; 
        for child in self.base.iterdir():
            pj = child / "session.json"
            if pj.exists():
                d = json.loads(pj.read_text(encoding="utf-8"))
                s = SessionState(session_id=d["session_id"], name=d.get("name",""), prompt=d.get("prompt",""), language=d.get("language"))
                s.created_at = d.get("created_at", s.created_at); s.running=d.get("running", False)
                s.transcript=d.get("transcript",""); s.chunks_processed=d.get("chunks_processed",0)
                s.seconds_captured=d.get("seconds_captured",0.0); s.last_analysis=d.get("last_analysis")
                items.append(s)
        return items
    def delete_session(self, sid: str) -> bool:
        d = self.base / sid
        if d.exists(): shutil.rmtree(d, ignore_errors=True); return True
        return False

    def save_group(self, g: GroupState):
        gd = self.group_dir(g.session_id, g.group_id)
        (gd / "group.json").write_text(json.dumps(g.__dict__, ensure_ascii=False, indent=2), encoding="utf-8")
    def load_group(self, sid: str, gid: str):
        p = self.group_dir(sid, gid) / "group.json"
        if not p.exists(): return None
        d = json.loads(p.read_text(encoding="utf-8"))
        g = GroupState(group_id=d["group_id"], session_id=d["session_id"], name=d["name"])
        g.created_at = d.get("created_at", g.created_at); return g
    def list_groups(self, sid: str):
        items=[]; gd=self.groups_dir(sid)
        for child in gd.iterdir():
            pj = child / "group.json"
            if pj.exists():
                d = json.loads(pj.read_text(encoding="utf-8"))
                g = GroupState(group_id=d["group_id"], session_id=d["session_id"], name=d["name"])
                g.created_at = d.get("created_at", g.created_at); items.append(g)
        return items
    def delete_group(self, sid: str, gid: str) -> bool:
        d = self.group_dir(sid, gid)
        if d.exists(): shutil.rmtree(d, ignore_errors=True); return True
        return False

    def save_lesson(self, l: LessonState):
        ld = self.lesson_dir(l.session_id, l.group_id, l.lesson_id)
        (ld / "lesson.json").write_text(json.dumps(l.__dict__, ensure_ascii=False, indent=2), encoding="utf-8")
    def load_lesson(self, sid: str, gid: str, lid: str):
        p = self.lesson_dir(sid, gid, lid) / "lesson.json"
        if not p.exists(): return None
        d = json.loads(p.read_text(encoding="utf-8"))
        l = LessonState(lesson_id=d["lesson_id"], group_id=d["group_id"], session_id=d["session_id"], name=d["name"])
        l.running=d.get("running", False); l.transcript=d.get("transcript",""); l.chunks_processed=d.get("chunks_processed",0)
        l.seconds_captured=d.get("seconds_captured",0.0); l.last_analysis=d.get("last_analysis")
        l.created_at=d.get("created_at", l.created_at); return l
    def list_lessons(self, sid: str, gid: str):
        items=[]; ld=self.lessons_dir(sid, gid)
        for child in ld.iterdir():
            pj = child / "lesson.json"
            if pj.exists():
                d = json.loads(pj.read_text(encoding="utf-8"))
                l = LessonState(lesson_id=d["lesson_id"], group_id=d["group_id"], session_id=d["session_id"], name=d["name"])
                l.running=d.get("running", False); l.transcript=d.get("transcript",""); l.chunks_processed=d.get("chunks_processed",0)
                l.seconds_captured=d.get("seconds_captured",0.0); l.last_analysis=d.get("last_analysis")
                l.created_at=d.get("created_at", l.created_at); items.append(l)
        return items
    def delete_lesson(self, sid: str, gid: str, lid: str):
        d = self.lesson_dir(sid, gid, lid)
        if d.exists(): shutil.rmtree(d, ignore_errors=True); return True
        return False
