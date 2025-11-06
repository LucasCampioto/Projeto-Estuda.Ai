
import threading, queue
from .audio_capture import AudioCaptureThread
from .transcription import Transcriber
from .llm import LLMClient
from ..models.session_state import LessonState, SessionStore
from ..core.config import settings
import logging
logger=logging.getLogger(__name__)
class LessonPipeline:
    def __init__(self, lesson: LessonState, store: SessionStore):
        self.lesson=lesson; self.store=store; self.q=queue.Queue(maxsize=8)
        self.transcriber=Transcriber(); self.llm=LLMClient(); self.capture=AudioCaptureThread(on_chunk=self._on_chunk)
        self.worker=None; self._stop=threading.Event()
    def _on_chunk(self, audio):
        try:
            self.q.put_nowait(audio); self.lesson.seconds_captured += settings.chunk_seconds
        except queue.Full:
            logger.warning('Fila cheia; descartando chunk.')
    def start(self):
        if self.worker and self.worker.is_alive(): return
        self._stop.clear(); self.lesson.running=True; self.store.save_lesson(self.lesson)
        self.capture.start(); 
        self.worker=threading.Thread(target=self._loop, daemon=True); self.worker.start()
    def stop(self):
        self._stop.set(); self.capture.stop()
        if self.worker: self.worker.join(timeout=2)
        self.lesson.running=False; self.store.save_lesson(self.lesson)
    def _loop(self):
        while not self._stop.is_set():
            try: audio=self.q.get(timeout=0.5)
            except queue.Empty: continue
            text=self.transcriber.transcribe_chunk(audio, settings.sample_rate)
            if text:
                if self.lesson.transcript: self.lesson.transcript+='\n'
                self.lesson.transcript+=text; self.lesson.chunks_processed+=1; self.store.save_lesson(self.lesson)
    def analyze_now(self, prompt:str)->str:
        res=self.llm.analyze(self.lesson.transcript, prompt)
        self.lesson.last_analysis=res; self.store.save_lesson(self.lesson); return res
