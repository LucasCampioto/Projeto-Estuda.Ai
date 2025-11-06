
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import router
from .core.config import settings
from .core.logging import setup_logging
from .api.assistants import router as assistants_router

app = FastAPI(title="System Audio Transcriber API v2.1", version="0.2.1")
setup_logging()
origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(router)
app.include_router(assistants_router)

@app.get("/")
def root(): return {"ok": True, "docs": "/docs"}
