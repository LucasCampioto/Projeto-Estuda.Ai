"use client";
import { useState } from "react";

export default function MessageInput({ onSend, sending, temperature, setTemperature, top_k, setTopK }) {
  const [text, setText] = useState("");

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          className="flex-1 input text-sm"
          placeholder="Digite sua mensagem..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (text.trim()) { onSend(text.trim()); setText(""); }
            }
          }}
          disabled={sending}
        />
        <button
          onClick={() => { if (text.trim()) { onSend(text.trim()); setText(""); } }}
          disabled={sending || !text.trim()}
          className="btn-primary flex items-center justify-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </div>
      <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
        <label className="flex items-center gap-2">
          Temperatura
          <input type="range" min="0" max="1" step="0.05" value={temperature} onChange={(e)=>setTemperature(parseFloat(e.target.value))} className="w-20" />
          <span className="w-10 text-right">{temperature.toFixed(2)}</span>
        </label>
        <label className="flex items-center gap-2">
          top_k
          <input type="number" min="1" max="20" value={top_k} onChange={(e)=>setTopK(parseInt(e.target.value||"8"))} className="w-16 input text-sm py-1" />
        </label>
      </div>
    </div>
  );
}
