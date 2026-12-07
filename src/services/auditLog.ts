import { sanitizeSingleLine } from '../utils/security';

export type AuditActionType =
  | 'auth_login'
  | 'auth_register'
  | 'auth_password_change'
  | 'backup_export'
  | 'backup_import'
  | 'demo_reset';

export interface AuditLogEntry {
  id: string;
  action: AuditActionType;
  actor: string;
  detail: string;
  timestamp: string;
}

const AUDIT_STORAGE_KEY = 'meetmind_audit_log_v1';
const MAX_AUDIT_ENTRIES = 100;

export function listAuditEvents(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AuditLogEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordAuditEvent(
  action: AuditActionType,
  actor: string,
  detail: string
): AuditLogEntry {
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    actor: sanitizeSingleLine(actor, 80) || 'system',
    detail: sanitizeSingleLine(detail, 240),
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...listAuditEvents()].slice(0, MAX_AUDIT_ENTRIES);
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota failures
  }
  return entry;
}

export function clearAuditEvents(): void {
  try {
    localStorage.removeItem(AUDIT_STORAGE_KEY);
  } catch {
    // ignore
  }
}
