import { sanitizeSingleLine } from './security';

export interface SubtaskItem {
  id: string;
  text: string;
  done: boolean;
}

export function addChecklistItem(list: SubtaskItem[], text: string): SubtaskItem[] {
  const clean = sanitizeSingleLine(text, 120);
  if (!clean) return list;
  return [
    ...list,
    { id: `sub-${Date.now()}-${list.length}`, text: clean, done: false },
  ];
}

export function toggleChecklistItem(list: SubtaskItem[], id: string): SubtaskItem[] {
  return list.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
}

export function computeChecklistProgress(list: SubtaskItem[]): {
  done: number;
  total: number;
  percent: number;
} {
  const total = list.length;
  const done = list.filter((i) => i.done).length;
  return {
    done,
    total,
    percent: total > 0 ? Math.round((done / total) * 100) : 0,
  };
}
