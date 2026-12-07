export interface SampleTranscriptPreset {
  id: string;
  label: string;
  title: string;
  rawText: string;
}

export const SAMPLE_TRANSCRIPT_PRESETS: SampleTranscriptPreset[] = [
  {
    id: 'product-launch',
    label: 'Product Launch Readiness',
    title: 'Sample: Product Launch Readiness Sync',
    rawText:
      '[00:00:12] Elena Vance: Welcome everyone. Let us review launch readiness for MeetMind.\n' +
      '[00:01:04] Marcus Chen: Storage persistence and IndexedDB backup validation passed all checks.\n' +
      '[00:02:18] Amara Okafor: Risk: large audio files above 50 MB could exceed browser quota if not capped.\n' +
      '[00:03:20] Elena Vance: Decision: Enforce 50 MB audio limit and 5 MB transcript limit.',
  },
  {
    id: 'client-discovery',
    label: 'Client Discovery Call',
    title: 'Sample: Enterprise Client Discovery Call',
    rawText:
      '[00:00:15] Sofia Alvarez: What are your primary pain points with meeting follow-ups?\n' +
      '[00:01:22] Client Lead: Decisions get buried in chat threads and overdue items are missed.\n' +
      '[00:02:45] Hannah Kim: We will configure a dedicated Decision Register and weekly PDF export.',
  },
  {
    id: 'incident-postmortem',
    label: 'Engineering Postmortem',
    title: 'Sample: Storage Latency Postmortem',
    rawText:
      '[00:00:20] David Kowalski: Let us review the root cause of slow JSON imports over 2 MB.\n' +
      '[00:01:35] Noah Lindqvist: Normalized IndexedDB object stores reduced write latency significantly.\n' +
      '[00:02:50] Liam O’Connor: Action: Add strict array caps and schema checks before write.',
  },
  {
    id: 'design-critique',
    label: 'Design System Critique',
    title: 'Sample: Editorial Theme Contrast Review',
    rawText:
      '[00:00:10] Priya Nair: Both Warm Ivory and Dark Charcoal themes pass contrast targets.\n' +
      '[00:01:15] Chloe Dubois: Question: Should mobile tables show compact summary chips below 480px?',
  },
];
