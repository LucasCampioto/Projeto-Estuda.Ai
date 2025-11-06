from __future__ import annotations
from pathlib import Path
import json, time, uuid, shutil
from typing import Optional, Dict, Any, List

class AssistantStore:
    def __init__(self, base_dir: str):
        self.base = Path(base_dir) / "assistants"
        self.base.mkdir(parents=True, exist_ok=True)

    def _adir(self, aid: str) -> Path:
        p = self.base / aid
        p.mkdir(parents=True, exist_ok=True)
        return p

    def _apath(self, aid: str) -> Path:
        return self._adir(aid) / "assistant.json"

    def create(self, **data) -> Dict[str, Any]:
        import time as _t
        aid = str(uuid.uuid4())
        now = _t.time()
        a = {
            "assistant_id": aid,
            "name": data.get("name","Assistant"),
            "description": data.get("description"),
            "scope_type": data.get("scope_type","session"),
            "session_id": data.get("session_id"),
            "group_id": data.get("group_id"),
            "lesson_id": data.get("lesson_id"),
            "system_prompt": data.get("system_prompt"),
            "llm_model": data.get("llm_model","gpt-4o-mini"),
            "embed_model": data.get("embed_model","text-embedding-3-small"),
            "top_k": int(data.get("top_k", 8)),
            "use_reranker": bool(data.get("use_reranker", False)),
            "status": "idle",
            "index_dir": str(self._adir(aid) / "index"),
            "auto_rebuild": bool(data.get("auto_rebuild", False)),
            "last_trained_at": None,
            "created_at": now,
            "updated_at": now,
            "require_context": bool(data.get("require_context", True)),
            "min_score": float(data.get("min_score", 0.2))
        }
        self.save(a); return a

    def save(self, a: Dict[str, Any]):
        a["updated_at"] = time.time()
        self._apath(a["assistant_id"]).write_text(json.dumps(a, ensure_ascii=False, indent=2), encoding="utf-8")

    def load(self, aid: str) -> Optional[Dict[str, Any]]:
        p = self._apath(aid)
        if not p.exists(): return None
        return json.loads(p.read_text(encoding="utf-8"))

    def delete(self, aid: str) -> bool:
        d = self._adir(aid)
        if d.exists():
            shutil.rmtree(d, ignore_errors=True)
            return True
        return False

    def list_all(self) -> List[Dict[str, Any]]:
        items = []
        for child in self.base.iterdir():
            pj = child / "assistant.json"
            if pj.exists():
                items.append(json.loads(pj.read_text(encoding="utf-8")))
        return items

    def _cdir(self, aid: str) -> Path:
        p = self._adir(aid) / "conversations"
        p.mkdir(parents=True, exist_ok=True)
        return p

    def _cpath(self, aid: str, cid: str) -> Path:
        return self._cdir(aid) / f"{cid}.json"

    def create_conversation(self, aid: str, title: str | None, system_prompt_override: str | None):
        cid = str(uuid.uuid4()); now = time.time()
        conv = {
            "conversation_id": cid,
            "assistant_id": aid,
            "title": title,
            "system_prompt_override": system_prompt_override,
            "created_at": now,
            "updated_at": now,
            "messages": []
        }
        self._cpath(aid, cid).write_text(json.dumps(conv, ensure_ascii=False, indent=2), encoding="utf-8")
        return conv

    def load_conversation(self, aid: str, cid: str):
        p = self._cpath(aid, cid)
        if not p.exists(): return None
        return json.loads(p.read_text(encoding="utf-8"))

    def list_conversations(self, aid: str) -> List[dict]:
        items = []
        for child in self._cdir(aid).iterdir():
            if child.suffix == ".json":
                items.append(json.loads(child.read_text(encoding="utf-8")))
        items.sort(key=lambda c: c.get("updated_at", 0), reverse=True)
        return items

    def delete_conversation(self, aid: str, cid: str) -> bool:
        p = self._cpath(aid, cid)
        if p.exists():
            p.unlink(missing_ok=True)
            return True
        return False

    def append_message(self, aid: str, cid: str, role: str, content: str, sources: list | None = None):
        conv = self.load_conversation(aid, cid)
        if not conv: return False
        conv["messages"].append({
            "role": role,
            "content": content,
            "sources": sources,
            "created_at": time.time()
        })
        conv["updated_at"] = time.time()
        self._cpath(aid, cid).write_text(json.dumps(conv, ensure_ascii=False, indent=2), encoding="utf-8")
        return True
