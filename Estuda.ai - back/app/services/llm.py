
from ..core.config import settings
import logging
logger=logging.getLogger(__name__)
class LLMClient:
    def __init__(self):
        if settings.llm_provider=='openai':
            from openai import OpenAI
            self._cli=OpenAI()
        else:
            raise ValueError('LLM_PROVIDER não suportado')
    def analyze(self, transcript:str, prompt:str)->str:
        if not transcript.strip(): return '(Sem conteúdo suficiente para análise)'
        try:
            resp=self._cli.chat.completions.create(model='gpt-4o-mini', temperature=0.2, messages=[
                {"role":"system","content":"Você é um analista objetivo. Responda de forma clara e estruturada."},
                {"role":"user","content":f"PROMPT:\n{prompt}\n\nTRANSCRIÇÃO:\n{transcript}"}
            ])
            return resp.choices[0].message.content.strip()
        except Exception as e:
            logger.exception('LLM erro: %s', e); return '(Falha ao gerar análise)'
