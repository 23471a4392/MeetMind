import { describe, expect, it } from 'vitest';
import { detectSpeechRecognitionSupport } from '../src/services/speechBridge';

describe('Web SpeechRecognition Bridge', () => {
  it('reports unavailable gracefully when SpeechRecognition is absent', () => {
    const res = detectSpeechRecognitionSupport();
    expect(res.supported).toBe(false);
    expect(res.reason).toContain('unavailable');
  });
});
