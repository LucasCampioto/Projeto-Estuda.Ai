// Simple fetch helper
const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

async function http(path, { method = "GET", body, headers } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText} :: ${text}`);
  }
  // Some endpoints may return 204
  try { return await res.json(); } catch { return {}; }
}

/* ----------------------------- Sessions ----------------------------- */
export function listSessions() { return http("/sessions"); }
export function createSession(payload) { return http("/sessions", { method: "POST", body: payload }); }
export function getSessionTree(sessionId) { return http(`/sessions/${sessionId}/tree`); }
export function updateSession(sessionId, payload) { return http(`/sessions/${sessionId}`, { method: "PATCH", body: payload }); }
export function deleteSession(sessionId) { return http(`/sessions/${sessionId}`, { method: "DELETE" }); }

/* ------------------------------ Groups ------------------------------ */
export function listGroups(sessionId) { return http(`/sessions/${sessionId}/groups`); }
export function createGroup(sessionId, payload) { return http(`/sessions/${sessionId}/groups`, { method: "POST", body: payload }); }
export function updateGroup(sessionId, groupId, payload) { return http(`/sessions/${sessionId}/groups/${groupId}`, { method: "PATCH", body: payload }); }
export function deleteGroup(sessionId, groupId) { return http(`/sessions/${sessionId}/groups/${groupId}`, { method: "DELETE" }); }

/* ------------------------------ Lessons ----------------------------- */
export function listLessons(sessionId, groupId) { return http(`/sessions/${sessionId}/groups/${groupId}/lessons`); }
export function createLesson(sessionId, groupId, payload) { return http(`/sessions/${sessionId}/groups/${groupId}/lessons`, { method: "POST", body: payload }); }
export function updateLesson(lessonId, payload) { return http(`/lessons/${lessonId}`, { method: "PATCH", body: payload }); }
export function deleteLesson(lessonId) { return http(`/lessons/${lessonId}`, { method: "DELETE" }); }
export function startLesson(lessonId) { return http(`/lessons/${lessonId}/start`, { method: "POST" }); }
export function stopLesson(lessonId) { return http(`/lessons/${lessonId}/stop`, { method: "POST" }); }
export function getTranscript(lessonId) { return http(`/lessons/${lessonId}/transcript`); }
export function getAnalysis(lessonId) { return http(`/lessons/${lessonId}/analysis`); }

/* ---------------------------- Assistants ---------------------------- */
export const AssistantsAPI = {
  list: () => http("/assistants"),
  get: (id) => http(`/assistants/${id}`),
  create: (payload) => http("/assistants", { method: "POST", body: payload }),
  update: (id, payload) => http(`/assistants/${id}`, { method: "PATCH", body: payload }),
  remove: (id) => http(`/assistants/${id}`, { method: "DELETE" }),
  train: (id) => http(`/assistants/${id}/train`, { method: "POST" }),
  createConversation: (assistantId, { title, system_prompt_override } = {}) =>
    http(`/assistants/${assistantId}/conversations`, { method: "POST", body: { title, system_prompt_override } }),
  listConversations: (assistantId) => http(`/assistants/${assistantId}/conversations`),
  getConversation: (assistantId, conversationId) => http(`/assistants/${assistantId}/conversations/${conversationId}`),
  deleteConversation: (assistantId, conversationId) => http(`/assistants/${assistantId}/conversations/${conversationId}`, { method: "DELETE" }),
  chat: (assistantId, conversationId, payload) =>
    http(`/assistants/${assistantId}/conversations/${conversationId}/chat`, { method: "POST", body: payload }),
};

/* ------------------------------ Exports ----------------------------- */
export const DataAPI = { listSessions, listGroups, listLessons };
export default API;
