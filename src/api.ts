const API_BASE = '/api'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers as Record<string, string> },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || res.statusText)
  }
  return res.json() as Promise<T>
}

export interface Subject {
  id: number
  name: string
  units: { id: number; subject_id: number; name: string }[]
}

export interface UploadResponse {
  material_id: number
  subject_id: number
  filename: string
  type: string
  chunks_created: number
  message: string
}

export interface MediaItem {
  id: number
  type: string
  filename: string
  page_number?: number | null
}

export interface ChatResponse {
  answer: string
  citations: { text: string; source: string; media?: MediaItem[] }[]
  media?: MediaItem[]
}

export interface GenerateNotesResponse {
  unit_name: string | null
  note_type: string
  content: string
  media?: MediaItem[]
}

export interface QuestionItem {
  id?: number
  text: string
  unit_id?: number
  marks?: number
}

export interface ExamPaper {
  exam_id: string
  subject_id: number
  questions: { id: number; text: string; marks: number; unit_id?: number }[]
  duration_minutes: number
}

export interface SubmitAnswerResponse {
  score: number
  max_marks: number
  feedback: string
  correct_points?: string
  missing_points?: string
}

export interface AnalyticsResponse {
  total_subjects: number
  total_attempts: number
  weak_topics: { topic: string; failure_count: number; subject_id: number }[]
  revision_suggestion: string | null
}

export const api = {
  getSubjects: () => request<Subject[]>(`/subjects`),
  createSubject: (name: string) => request<Subject>(`/subjects`, { method: 'POST', body: JSON.stringify({ name }) }),
  deleteSubject: (id: number) => request<{ ok: boolean }>(`/subjects/${id}`, { method: 'DELETE' }),
  getSubject: (id: number) => request<Subject>(`/subjects/${id}`),
  upload: async (subjectId: number, materialType: string, file: File) => {
    const form = new FormData()
    form.append('subject_id', String(subjectId))
    form.append('material_type', materialType)
    form.append('file', file)
    const res = await fetch(`${API_BASE}/upload`, { method: 'POST', body: form })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }))
      throw new Error(err.detail || res.statusText)
    }
    return res.json() as Promise<UploadResponse>
  },
  chat: (question: string, subjectId?: number) =>
    request<ChatResponse>(`/chat`, { method: 'POST', body: JSON.stringify({ question, subject_id: subjectId ?? null }) }),
  generateNotes: (subjectId: number, noteType: string, unitId?: number) =>
    request<GenerateNotesResponse>(`/generate-notes`, {
      method: 'POST',
      body: JSON.stringify({ subject_id: subjectId, unit_id: unitId ?? null, note_type: noteType }),
    }),
  generateQuestions: (subjectId: number, kind: string, limit?: number, unitId?: number) =>
    request<{ questions: QuestionItem[] }>(`/generate-questions`, {
      method: 'POST',
      body: JSON.stringify({ subject_id: subjectId, kind, limit: limit ?? 10, unit_id: unitId ?? null }),
    }),
  startExam: (subjectId: number, numQuestions: number, durationMinutes: number, unitIds?: number[]) =>
    request<ExamPaper>(`/start-exam`, {
      method: 'POST',
      body: JSON.stringify({
        subject_id: subjectId,
        unit_ids: unitIds ?? null,
        num_questions: numQuestions,
        duration_minutes: durationMinutes,
      }),
    }),
  submitAnswer: (examId: string, questionId: number, studentAnswer: string) =>
    request<SubmitAnswerResponse>(`/submit-answer`, {
      method: 'POST',
      body: JSON.stringify({ exam_id: examId, question_id: questionId, student_answer: studentAnswer }),
    }),
  getAnalytics: (subjectId?: number) =>
    request<AnalyticsResponse>(`/analytics${subjectId != null ? `?subject_id=${subjectId}` : ''}`),
}
