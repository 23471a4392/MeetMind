export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function validateMeetingPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Request body must be JSON object.' };
  const r = body as Record<string, unknown>;
  if (typeof r.title !== 'string' || !r.title.trim()) {
    return { ok: false, error: 'Meeting title is required.' };
  }
  if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) {
    return { ok: false, error: 'Meeting date must be YYYY-MM-DD.' };
  }
  if (typeof r.startTime !== 'string' || typeof r.endTime !== 'string' || r.startTime >= r.endTime) {
    return { ok: false, error: 'Valid startTime and endTime (endTime > startTime) are required.' };
  }
  return { ok: true };
}

export function validateTaskPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Request body must be JSON object.' };
  const r = body as Record<string, unknown>;
  if (typeof r.title !== 'string' || !r.title.trim()) {
    return { ok: false, error: 'Task title is required.' };
  }
  if (typeof r.deadline !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.deadline)) {
    return { ok: false, error: 'Task deadline must be YYYY-MM-DD.' };
  }
  return { ok: true };
}

export function validateDecisionPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Request body must be JSON object.' };
  const r = body as Record<string, unknown>;
  if (typeof r.title !== 'string' || !r.title.trim()) {
    return { ok: false, error: 'Decision title is required.' };
  }
  return { ok: true };
}
