export function toggleAgendaItemDone(
  completedIndices: number[],
  index: number
): number[] {
  if (index < 0) return completedIndices;
  return completedIndices.includes(index)
    ? completedIndices.filter((i) => i !== index)
    : [...completedIndices, index].sort((a, b) => a - b);
}

export function computeAgendaCompletionPercent(
  totalAgendaItems: number,
  completedIndices: number[]
): number {
  if (totalAgendaItems <= 0) return 0;
  const uniqueValid = new Set(completedIndices.filter((i) => i >= 0 && i < totalAgendaItems));
  return Math.round((uniqueValid.size / totalAgendaItems) * 100);
}
