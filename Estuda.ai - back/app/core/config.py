
from pydantic import BaseModel
from dotenv import load_dotenv
import os
from pathlib import Path

load_dotenv()

class Settings(BaseModel):
    asr_backend: str = os.getenv("ASR_BACKEND", "whisper_api")
    asr_model: str = os.getenv("ASR_MODEL", "whisper-1")
    asr_local_model: str = os.getenv("ASR_LOCAL_MODEL", "small")
    default_language: str = os.getenv("DEFAULT_LANGUAGE", "pt")
    llm_provider: str = os.getenv("LLM_PROVIDER", "openai")
    openai_api_key: str | None = os.getenv("OPENAI_API_KEY")
    audio_input: str = os.getenv("AUDIO_INPUT", "loopback")
    sample_rate: int = int(os.getenv("SAMPLE_RATE", "48000"))
    channels: int = int(os.getenv("CHANNELS", "2"))
    chunk_seconds: int = int(os.getenv("CHUNK_SECONDS", "10"))
    data_dir: str = os.getenv("DATA_DIR", "./data")
    host: str = os.getenv("HOST", "127.0.0.1")
    port: int = int(os.getenv("PORT", "8000"))
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    def ensure_dirs(self):
        Path(self.data_dir).mkdir(parents=True, exist_ok=True)
settings = Settings()
settings.ensure_dirs()
