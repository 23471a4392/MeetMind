import React from 'react';
import type { DecisionImpact, DecisionStatus, MeetingStatus, TaskPriority, TaskStatus } from '../types';

export const MeetingStatusBadge: React.FC<{ status: MeetingStatus }> = ({ status }) => {
  const cls =
    status === 'Completed'
      ? 'badge-emerald'
      : status === 'Scheduled'
        ? 'badge-primary'
        : status === 'In Progress'
          ? 'badge-gold'
          : status === 'Cancelled'
            ? 'badge-danger'
            : 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
};

export const TaskStatusBadge: React.FC<{ status: TaskStatus }> = ({ status }) => {
  const cls =
    status === 'Completed'
      ? 'badge-emerald'
      : status === 'Overdue'
        ? 'badge-danger'
        : status === 'Under Review'
          ? 'badge-gold'
          : status === 'In Progress'
            ? 'badge-primary'
            : 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
};

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const cls =
    priority === 'Urgent'
      ? 'badge-danger'
      : priority === 'High'
        ? 'badge-primary'
        : priority === 'Medium'
          ? 'badge-amber'
          : 'badge-neutral';
  return <span className={`badge ${cls}`}>{priority}</span>;
};

export const DecisionStatusBadge: React.FC<{ status: DecisionStatus }> = ({ status }) => {
  const cls =
    status === 'Implemented'
      ? 'badge-emerald'
      : status === 'Approved'
        ? 'badge-primary'
        : status === 'Revisited'
          ? 'badge-amber'
          : 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
};

export const ImpactBadge: React.FC<{ impact: DecisionImpact }> = ({ impact }) => {
  const cls =
    impact === 'Critical'
      ? 'badge-danger'
      : impact === 'High'
        ? 'badge-primary'
        : impact === 'Medium'
          ? 'badge-gold'
          : 'badge-neutral';
  return <span className={`badge ${cls}`}>{impact}</span>;
};
