from __future__ import annotations
from typing import List, Dict
from openai import OpenAI

_client = OpenAI()

def chat_complete(messages: List[Dict[str, str]], model: str = "gpt-4o-mini", temperature: float = 0.2) -> str:
    resp = _client.chat.completions.create(model=model, messages=messages, temperature=temperature)
    return resp.choices[0].message.content.strip()
