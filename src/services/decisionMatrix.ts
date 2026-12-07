import type { DecisionImpact, DecisionRecord, DecisionStatus } from '../types';

export interface DecisionMatrixRow {
  impact: DecisionImpact;
  counts: Record<DecisionStatus, number>;
  total: number;
}

const IMPACTS: DecisionImpact[] = ['Critical', 'High', 'Medium', 'Low'];

export function buildDecisionImpactMatrix(decisions: DecisionRecord[]): DecisionMatrixRow[] {
  return IMPACTS.map((impact) => {
    const matching = decisions.filter((d) => d.impact === impact);
    const counts: Record<DecisionStatus, number> = {
      Proposed: 0,
      Approved: 0,
      Implemented: 0,
      Revisited: 0,
    };
    for (const d of matching) counts[d.status] += 1;
    return {
      impact,
      counts,
      total: matching.length,
    };
  });
}
