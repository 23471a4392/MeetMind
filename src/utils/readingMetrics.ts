export function computeWordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateReadingMinutes(text: string, wordsPerMinute = 200): number {
  const words = computeWordCount(text);
  if (words === 0) return 0;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}
