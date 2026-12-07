export interface SpeechRecognitionSupport {
  supported: boolean;
  reason?: string;
}

export function detectSpeechRecognitionSupport(): SpeechRecognitionSupport {
  if (typeof window === 'undefined') {
    return { supported: false, reason: 'No browser window context.' };
  }
  const win = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  if (typeof win.SpeechRecognition === 'function' || typeof win.webkitSpeechRecognition === 'function') {
    return { supported: true };
  }
  return {
    supported: false,
    reason: 'Web SpeechRecognition API is unavailable in this browser.',
  };
}
