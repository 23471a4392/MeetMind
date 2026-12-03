import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Plus, Save, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MeetingStatus, MeetingType } from '../types';
import { detectMeetingConflicts, pad2, suggestNextAvailableSlot, toLocalDateKey } from '../utils/date';
import { sanitizeSingleLine } from '../utils/security';

const TYPES: MeetingType[] = [
  'Product Review',
  'Engineering Sync',
  'Client Call',
  'Sprint Planning',
  'Executive Briefing',
  'Design Critique',
  '1:1 Check-in',
  'Retrospective',
];

const STATUSES: MeetingStatus[] = ['Scheduled', 'In Progress', 'Completed', 'Cancelled', 'Archived'];

function addMinutesToTime(startTime: string, minutes: number): string {
  const [h, m] = startTime.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return '10:45';
  const total = Math.min(23 * 60 + 55, h * 60 + m + minutes);
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

export const CreateMeetingPage: React.FC = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { db, currentUser, preferences, createMeeting, updateMeeting, notifyToast } = useApp();
  const navigate = useNavigate();

  const existing = useMemo(() => (id ? db.meetings.find((m) => m.id === id) : undefined), [db.meetings, id]);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [date, setDate] = useState(existing?.date ?? toLocalDateKey());
  const [startTime, setStartTime] = useState(existing?.startTime ?? '10:00');
  const [endTime, setEndTime] = useState(
    existing?.endTime ?? addMinutesToTime('10:00', preferences.defaultMeetingDuration)
  );
  const [meetingType, setMeetingType] = useState<MeetingType>(existing?.meetingType ?? 'Product Review');
  const [status, setStatus] = useState<MeetingStatus>(existing?.status ?? 'Scheduled');
  const [organizer, setOrganizer] = useState(existing?.organizer ?? currentUser?.name ?? 'Elena Vance');
  const [participants, setParticipants] = useState<string[]>(
    existing?.participants ?? [currentUser?.name ?? 'Elena Vance']
  );
  const [customParticipant, setCustomParticipant] = useState('');
  const [agendaText, setAgendaText] = useState((existing?.agenda ?? []).join('\n'));
  const [tagsText, setTagsText] = useState((existing?.tags ?? []).join(', '));
  const [error, setError] = useState('');

  const conflicts = useMemo(
    () =>
      detectMeetingConflicts(
        { id: existing?.id ?? 'candidate', date, startTime, endTime },
        db.meetings
      ),
    [existing?.id, date, startTime, endTime, db.meetings]
  );

  if (isEdit && !existing) {
    return (
      <div className="card">
        <div className="card-body">
          <p>Meeting not found.</p>
          <Link to="/meetings" className="btn btn-secondary btn-sm">
            Back to Meetings
          </Link>
        </div>
      </div>
    );
  }

  const toggleParticipant = (name: string) => {
    setParticipants((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const addCustomParticipant = () => {
    const clean = sanitizeSingleLine(customParticipant, 60);
    if (!clean) return;
    if (!participants.includes(clean)) {
      setParticipants((prev) => [...prev, clean]);
    }
    setCustomParticipant('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Meeting title is required.');
      return;
    }
    if (!date) {
      setError('Meeting date is required.');
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time.');
      return;
    }

    const agenda = agendaText
      .split('\n')
      .map((l) => sanitizeSingleLine(l, 160))
      .filter(Boolean);
    const tags = tagsText
      .split(',')
      .map((t) => sanitizeSingleLine(t, 30).toLowerCase())
      .filter(Boolean);

    if (isEdit && existing) {
      updateMeeting(existing.id, {
        title,
        description,
        date,
        startTime,
        endTime,
        meetingType,
        status,
        organizer,
        participants,
        agenda,
        tags,
      });
      navigate(`/meetings/${existing.id}`);
    } else {
      const created = createMeeting({
        title,
        description,
        date,
        startTime,
        endTime,
        meetingType,
        status,
        organizer,
        participants,
        agenda,
        tags,
      });
      navigate(`/meetings/${created.id}`);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Meeting' : 'Create Meeting'}</h1>
          <p className="page-subtitle">
            {isEdit
              ? 'Update schedule, participants, agenda, and meeting metadata.'
              : 'Schedule a new meeting with agenda items and conflict checking.'}
          </p>
        </div>
        <Link to={isEdit && existing ? `/meetings/${existing.id}` : '/meetings'} className="btn btn-secondary btn-sm">
          <ArrowLeft size={14} /> Cancel
        </Link>
      </div>

      {conflicts.length > 0 && (
        <div
          className="notice-banner"
          style={{
            marginBottom: 14,
            borderColor: 'var(--accent-amber)',
            background: 'var(--accent-amber-soft)',
            color: 'var(--text-primary)',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span className="flex items-center gap-2">
            <AlertTriangle size={16} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
            <span>
              <strong>Schedule conflict detected:</strong> Overlaps with{' '}
              {conflicts.map((c) => `"${c.title}" (${c.startTime}–${c.endTime})`).join(', ')}.
            </span>
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const slot = suggestNextAvailableSlot(
                date,
                preferences.defaultMeetingDuration,
                db.meetings,
                existing?.id
              );
              if (!slot) {
                notifyToast('No open slot found between 09:00 and 18:00 on this date.', 'error');
                return;
              }
              setStartTime(slot.startTime);
              setEndTime(slot.endTime);
              notifyToast(`Applied available slot ${slot.startTime}–${slot.endTime}`, 'success');
            }}
          >
            Suggest Free Slot
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card">
        <div className="card-body">
          <div className="grid grid-cols-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="mtg-title">
                Meeting Title *
              </label>
              <input
                id="mtg-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q4 Architecture Review"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="mtg-organizer">
                Organizer *
              </label>
              <input
                id="mtg-organizer"
                className="input"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="mtg-desc">
              Description
            </label>
            <textarea
              id="mtg-desc"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Goals, context, and expected outcomes..."
            />
          </div>

          <div className="grid grid-cols-4" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="mtg-date">
                Date *
              </label>
              <input
                id="mtg-date"
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="mtg-start">
                Start Time *
              </label>
              <input
                id="mtg-start"
                type="time"
                className="input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="mtg-end">
                End Time *
              </label>
              <input
                id="mtg-end"
                type="time"
                className="input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="mtg-type">
                Meeting Type
              </label>
              <select
                id="mtg-type"
                className="select"
                value={meetingType}
                onChange={(e) => setMeetingType(e.target.value as MeetingType)}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="mtg-status">
                Status
              </label>
              <select
                id="mtg-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as MeetingStatus)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="mtg-tags">
                Tags (comma-separated)
              </label>
              <input
                id="mtg-tags"
                className="input"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="roadmap, q4, engineering"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Participants ({participants.length} selected)</label>
            <div className="flex wrap gap-1" style={{ marginBottom: 8 }}>
              {db.participants.map((p) => {
                const selected = participants.includes(p.name);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleParticipant(p.name)}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                className="input"
                value={customParticipant}
                onChange={(e) => setCustomParticipant(e.target.value)}
                placeholder="Add external participant name..."
                aria-label="Add custom participant"
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={addCustomParticipant}>
                <Plus size={14} /> Add
              </button>
            </div>
            {participants.length > 0 && (
              <div className="flex wrap gap-1" style={{ marginTop: 8 }}>
                {participants.map((name) => (
                  <span key={name} className="badge badge-neutral">
                    {name}
                    <button
                      type="button"
                      onClick={() => toggleParticipant(name)}
                      style={{ border: 'none', background: 'transparent', padding: 0, display: 'inline-flex' }}
                      aria-label={`Remove ${name}`}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="mtg-agenda">
              Agenda Items (one per line)
            </label>
            <textarea
              id="mtg-agenda"
              className="textarea"
              value={agendaText}
              onChange={(e) => setAgendaText(e.target.value)}
              placeholder={'Review metrics\nAlign on ownership\nConfirm next steps'}
            />
          </div>

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: 12 }}>
              {error}
            </div>
          )}

          <div className="flex justify-between gap-2">
            <Link to="/meetings" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> {isEdit ? 'Save Changes' : 'Create Meeting'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
