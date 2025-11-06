
import logging, threading, time, numpy as np
from ..core.config import settings
logger=logging.getLogger(__name__)
try:
    import soundcard as sc
    _SC=True
except Exception as e:
    logger.warning("soundcard não disponível: %s", e); _SC=False

class AudioCaptureThread:
    def __init__(self, on_chunk):
        self.on_chunk=on_chunk; self._stop=threading.Event(); self._t=None
        self.sr=settings.sample_rate; self.ch=settings.channels; self.chunk=settings.chunk_seconds
    def start(self):
        if self._t and self._t.is_alive(): return
        self._stop.clear(); self._t=threading.Thread(target=self._run,daemon=True); self._t.start()
    def stop(self):
        self._stop.set(); 
        if self._t: self._t.join(timeout=2)
    def _run(self):
        if not _SC: logger.error("soundcard indisponível"); return
        if settings.audio_input=='loopback':
            sp=sc.default_speaker(); mic=sc.get_microphone(sp.name, include_loopback=True)
        else:
            mic=sc.default_microphone()
        frames=int(self.sr*0.25); collected=[]; last=time.time()
        with mic.recorder(samplerate=self.sr, channels=self.ch) as rec:
            while not self._stop.is_set():
                small=rec.record(numframes=frames); collected.append(small)
                if (time.time()-last)>=self.chunk and collected:
                    chunk=np.concatenate(collected,axis=0).astype(np.float32); collected=[]; last=time.time()
                    try: self.on_chunk(chunk)
                    except Exception as e: logger.exception("on_chunk erro: %s", e)
            if collected:
                chunk=np.concatenate(collected,axis=0).astype(np.float32)
                try: self.on_chunk(chunk)
                except Exception as e: logger.exception("on_chunk flush erro: %s", e)
