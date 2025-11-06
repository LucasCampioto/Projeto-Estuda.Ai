"use client";
import Markdown from "../../lib/markdown";

export default function ChatMessages({ messages }) {
  if (!messages || messages.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>Olá! Sou seu assistente. Como posso ajudar com as transcrições?</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {(messages || []).map((m, idx) => (
        <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[80%] rounded-lg p-3 ${m.role === "user" ? "bg-[#3B82F6] text-white" : "bg-gray-200 text-gray-900"}`}>
            {m.role === "assistant" ? <Markdown>{m.content || ""}</Markdown> : <div>{m.content || ""}</div>}
            {m.sources && m.sources.length > 0 && (
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">Fontes ({m.sources.length})</summary>
                <ul className="mt-2 list-disc list-inside text-sm text-gray-700">
                  {m.sources.map((s, i) => (
                    <li key={i}>[{i+1}] {s.source_type} · {s.lesson_name || s.lesson_id} {typeof s.score === "number" ? `(score ${s.score.toFixed(2)})` : ""}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
