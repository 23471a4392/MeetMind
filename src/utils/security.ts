export const MAX_TRANSCRIPT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AUDIO_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_BACKUP_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TRANSCRIPT_EXT = ['.txt', '.vtt', '.srt', '.md', '.json'];
const ALLOWED_AUDIO_EXT = ['.webm', '.mp3', '.wav', '.m4a', '.ogg'];

/**
 * Normalizes user text input by stripping ASCII control characters (except newline/tab)
 * and collapsing excessive length. React escapes JSX text automatically, so we never
 * inject raw HTML strings into the DOM.
 */
export function sanitizeText(input: string, maxLength = 20000): string {
  if (typeof input !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const cleaned = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return cleaned.slice(0, maxLength);
}

export function sanitizeSingleLine(input: string, maxLength = 200): string {
  return sanitizeText(input, maxLength).replace(/[\r\n]+/g, ' ').trim();
}

export function sanitizeFilename(name: string): string {
  return (
    sanitizeSingleLine(name, 80)
      .replace(/[<>:"/\\|?*]+/g, '-')
      .replace(/\s+/g, '_') || 'meetmind-export'
  );
}

/**
 * Guards CSV cell values against spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function validateTranscriptFile(file: File): { valid: boolean; error?: string } {
  const lower = file.name.toLowerCase();
  const hasExt = ALLOWED_TRANSCRIPT_EXT.some((ext) => lower.endsWith(ext));
  if (!hasExt) {
    return {
      valid: false,
      error: `Unsupported file type. Allowed formats: ${ALLOWED_TRANSCRIPT_EXT.join(', ')}`,
    };
  }
  if (file.size > MAX_TRANSCRIPT_FILE_BYTES) {
    return {
      valid: false,
      error: 'Transcript file exceeds the 5 MB safety limit.',
    };
  }
  return { valid: true };
}

export function validateAudioFile(file: File): { valid: boolean; error?: string } {
  const lower = file.name.toLowerCase();
  const hasExt = ALLOWED_AUDIO_EXT.some((ext) => lower.endsWith(ext)) || file.type.startsWith('audio/');
  if (!hasExt) {
    return {
      valid: false,
      error: `Unsupported audio format. Allowed: ${ALLOWED_AUDIO_EXT.join(', ')}`,
    };
  }
  if (file.size > MAX_AUDIO_FILE_BYTES) {
    return {
      valid: false,
      error: 'Audio file exceeds the 50 MB local browser storage limit.',
    };
  }
  return { valid: true };
}

export function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too Short' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    digit: boolean;
    symbol: boolean;
  };
} {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    digit: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  if (password.length < 6) {
    return { score: 0, label: 'Too Short', checks };
  }
  const passed = Object.values(checks).filter(Boolean).length;
  if (passed <= 2) return { score: 1, label: 'Weak', checks };
  if (passed === 3) return { score: 2, label: 'Fair', checks };
  if (passed === 4) return { score: 3, label: 'Strong', checks };
  return { score: 4, label: 'Very Strong', checks };
}

/**
 * Demo-only deterministic password obfuscation for local simulation.
 * Not cryptographically suitable for production server authentication.
 */
export function demoHashPassword(password: string): string {
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash * 33) ^ password.charCodeAt(i);
  }
  return `demo_${(hash >>> 0).toString(16)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export const MAX_BACKUP_COLLECTION_ITEMS = 2000;

function hasStringField(obj: unknown, key: string): boolean {
  return (
    Boolean(obj) &&
    typeof obj === 'object' &&
    typeof (obj as Record<string, unknown>)[key] === 'string' &&
    String((obj as Record<string, unknown>)[key]).trim().length > 0
  );
}

export function validateWorkspaceBackupJson(rawJson: string): {
  ok: boolean;
  error?: string;
  data?: Record<string, unknown>;
} {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    return { ok: false, error: 'Backup file is empty.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Invalid backup root: expected JSON object.' };
  }

  const record = parsed as Record<string, unknown>;
  const requiredArrays = ['meetings', 'tasks', 'decisions'] as const;
  for (const key of requiredArrays) {
    const val = record[key];
    if (!Array.isArray(val)) {
      return { ok: false, error: `Invalid backup schema: "${key}" must be an array.` };
    }
    if (val.length > MAX_BACKUP_COLLECTION_ITEMS) {
      return {
        ok: false,
        error: `Backup collection "${key}" exceeds ${MAX_BACKUP_COLLECTION_ITEMS} item limit.`,
      };
    }
    if (!val.every((item) => hasStringField(item, 'id') && hasStringField(item, 'title'))) {
      return {
        ok: false,
        error: `Invalid item in "${key}": every record must have non-empty string id and title.`,
      };
    }
  }

  return { ok: true, data: record };
}
