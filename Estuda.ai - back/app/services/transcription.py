
import logging, io, numpy as np, soundfile as sf
from ..core.config import settings
logger=logging.getLogger(__name__)
class Transcriber:
    def __init__(self):
        self.backend=settings.asr_backend
        if self.backend=='faster_whisper': self._init_fw()
        else: self._init_oai()
    def _init_oai(self):
        try:
            from openai import OpenAI
            self._oai=OpenAI()
        except Exception as e:
            logger.exception("OpenAI init fail: %s", e); self._oai=None
    def _init_fw(self):
        try:
            from faster_whisper import WhisperModel
            self._fw=WhisperModel(settings.asr_local_model, compute_type='auto')
        except Exception as e:
            logger.exception("FW init fail: %s", e); self._fw=None
    def _mono(self,a:np.ndarray)->np.ndarray:
        if a.ndim==2 and a.shape[1]>1: return a.mean(axis=1)
        return a.reshape(-1)
    def transcribe_chunk(self, audio: np.ndarray, sr:int)->str:
        if self.backend=='faster_whisper' and self._fw is not None:
            audio_m=self._mono(audio); segs, _=self._fw.transcribe(audio_m, language=settings.default_language, vad_filter=True)
            return " ".join((s.text or '').strip() for s in segs if s and s.text)
        elif getattr(self, "_oai", None) is not None:
            audio_m=self._mono(audio); buf=io.BytesIO(); sf.write(buf, audio_m, sr, format='WAV'); buf.seek(0)
            try:
                resp=self._oai.audio.transcriptions.create(model=settings.asr_model, file=('chunk.wav', buf, 'audio/wav'), language=settings.default_language)
                return resp.text or ''
            except Exception as e:
                logger.exception("OpenAI transcribe erro: %s", e); return ''
        else:
            logger.error("Sem backend ASR"); return ''
