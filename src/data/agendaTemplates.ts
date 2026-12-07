import type { MeetingType } from '../types';

export interface AgendaTemplate {
  id: string;
  name: string;
  meetingType: MeetingType;
  defaultDuration: number;
  items: string[];
}

export const AGENDA_TEMPLATES: AgendaTemplate[] = [
  {
    id: 'tpl-standup',
    name: 'Daily Standup',
    meetingType: 'Engineering Sync',
    defaultDuration: 15,
    items: ['Yesterday progress', 'Today priorities', 'Active blockers & dependencies'],
  },
  {
    id: 'tpl-sprint',
    name: 'Sprint Planning',
    meetingType: 'Sprint Planning',
    defaultDuration: 60,
    items: ['Capacity & PTO check', 'Carryover review', 'Commit sprint backlog', 'Risk & QA sign-off'],
  },
  {
    id: 'tpl-retro',
    name: 'Sprint Retrospective',
    meetingType: 'Retrospective',
    defaultDuration: 45,
    items: ['What went well', 'What slowed us down', 'Actionable process experiments'],
  },
  {
    id: 'tpl-client',
    name: 'Client Discovery Call',
    meetingType: 'Client Call',
    defaultDuration: 45,
    items: ['Current workflow pain points', 'Success metrics & timeline', 'Security & compliance checklist', 'Next steps'],
  },
  {
    id: 'tpl-design',
    name: 'Design Critique',
    meetingType: 'Design Critique',
    defaultDuration: 45,
    items: ['Problem framing & constraints', 'Interactive walkthrough', 'Accessibility & contrast feedback'],
  },
];
