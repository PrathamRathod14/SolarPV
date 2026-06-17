import type {
  AnswerResponse,
  AssessmentResponse,
  ContextResponse,
  KBRule,
  ProjectContext,
  RoofVisionResponse,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

export const api = {
  buildContext: (ctx: ProjectContext) => post<ContextResponse>("/context", ctx),
  assess: (ctx: ProjectContext) => post<AssessmentResponse>("/assess", ctx),
  answer: (question: string, context: ProjectContext) =>
    post<AnswerResponse>("/answer", { question, context }),
  rules: async (): Promise<KBRule[]> => {
    const res = await fetch(`${BASE}/rules`);
    if (!res.ok) throw new Error(`/rules -> ${res.status}`);
    return res.json();
  },
  visionRoof: async (file?: File): Promise<RoofVisionResponse> => {
    const fd = new FormData();
    if (file) fd.append("file", file);
    const res = await fetch(`${BASE}/vision/roof`, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`/vision/roof -> ${res.status}`);
    return res.json();
  },
};
