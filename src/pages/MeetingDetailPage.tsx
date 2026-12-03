import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckSquare,
  Clock,
  Copy,
  Download,
  Edit3,
  FileText,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scale,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  DecisionStatusBadge,
  MeetingStatusBadge,
  PriorityBadge,
  TaskStatusBadge,
} from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { getEffectiveTaskStatus } from '../services/analytics';
import { triggerBrowserDownload } from '../services/exportEngine';
import { buildIcsCalendar } from '../services/icsExport';
import { sanitizeFilename } from '../utils/security';
import type { AttendanceStatus } from '../types';
import {
  calculateDurationMinutes,
  formatDate,
  formatSecondsClock,
  formatTime,
  toLocalDateKey,
} from '../utils/date';

export const MeetingDetailPage: React.FC = () => {
  const { id } = useParams();
  const { db, preferences, duplicateMeeting, updateMeeting, deleteMeeting, toggleTaskComplete } =
    useApp();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const meeting = useMemo(() => db.meetings.find((m) => m.id === id), [db.meetings, id]);
  const transcript = useMemo(
    () => db.transcripts.find((t) => t.id === meeting?.transcriptId || t.meetingId === meeting?.id),
    [db.transcripts, meeting]
  );
  const note = useMemo(
    () => db.notes.find((n) => n.id === meeting?.notesId || n.meetingId === meeting?.id),
    [db.notes, meeting]
  );
  const tasks = useMemo(
    () => db.tasks.filter((t) => t.meetingId === meeting?.id),
    [db.tasks, meeting]
  );
  const decisions = useMemo(
    () => db.decisions.filter((d) => d.meetingId === meeting?.id),
    [db.decisions, meeting]
  );

  if (!meeting) {
    return (
      <div className="card">
        <div className="card-body">
          <h1 className="page-title">Meeting Not Found</h1>
          <p className="muted">This meeting record does not exist or has been deleted.</p>
          <Link to="/meetings" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to Meetings
          </Link>
        </div>
      </div>
    );
  }

  const today = toLocalDateKey();

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2 wrap" style={{ marginBottom: 4 }}>
            <Link to="/meetings" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
              <ArrowLeft size={14} /> Meetings
            </Link>
            <MeetingStatusBadge status={meeting.status} />
            <span className="badge badge-neutral">{meeting.meetingType}</span>
          </div>
          <h1 className="page-title">{meeting.title}</h1>
          <p className="page-subtitle">
            {formatDate(meeting.date, preferences.dateFormat)} •{' '}
            {formatTime(meeting.startTime, preferences.timeFormat)} –{' '}
            {formatTime(meeting.endTime, preferences.timeFormat)} (
            {calculateDurationMinutes(meeting.startTime, meeting.endTime)}m) • Organizer:{' '}
            {meeting.organizer}
          </p>
        </div>

        <div className="page-actions">
          <Link to={`/meetings/${meeting.id}/edit`} className="btn btn-secondary btn-sm">
            <Edit3 size={14} /> Edit
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const ics = buildIcsCalendar([meeting], meeting.title);
              triggerBrowserDownload(
                new Blob([ics], { type: 'text/calendar;charset=utf-8' }),
                `${sanitizeFilename(meeting.title)}.ics`
              );
            }}
          >
            <Download size={14} /> Export .ics
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const copy = duplicateMeeting(meeting.id);
              if (copy) navigate(`/meetings/${copy.id}`);
            }}
          >
            <Copy size={14} /> Duplicate
          </button>
          <Link to={`/capture?meetingId=${meeting.id}`} className="btn btn-secondary btn-sm">
            <Mic size={14} /> Capture / Transcript
          </Link>
          <Link to={`/notes-generator?meetingId=${meeting.id}`} className="btn btn-primary btn-sm">
            <Sparkles size={14} /> Generate Notes
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3" style={{ marginBottom: 16 }}>
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header">
            <strong className="card-title">Overview & Agenda</strong>
          </div>
          <div className="card-body">
            <p style={{ marginTop: 0 }}>{meeting.description || 'No description provided.'}</p>
            <strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>Agenda</strong>
            {meeting.agenda.length === 0 ? (
              <p className="muted">No agenda items added.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {meeting.agenda.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
            {meeting.tags.length > 0 && (
              <div className="flex wrap gap-1" style={{ marginTop: 12 }}>
                {meeting.tags.map((t) => (
                  <span key={t} className="badge badge-neutral">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <Users size={15} /> Attendance ({meeting.participants.length})
            </strong>
            <span className="badge badge-emerald">
              {
                meeting.participants.filter(
                  (p) => (meeting.attendance?.[p] ?? 'Invited') === 'Attended'
                ).length
              }{' '}
              attended
            </span>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              className="flex items-center justify-between gap-2"
              style={{
                padding: '6px 8px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span className="flex items-center gap-1 mono" style={{ fontSize: 12 }}>
                <Clock size={13} /> {formatSecondsClock(elapsedSeconds)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setTimerRunning((v) => !v)}
                  aria-label={timerRunning ? 'Pause meeting timer' : 'Start meeting timer'}
                >
                  {timerRunning ? <Pause size={12} /> : <Play size={12} />}
                  {timerRunning ? 'Pause' : 'Timer'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ minHeight: 28, minWidth: 28 }}
                  onClick={() => {
                    setTimerRunning(false);
                    setElapsedSeconds(0);
                  }}
                  aria-label="Reset meeting timer"
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>

            {meeting.participants.map((p) => {
              const currentAttendance = meeting.attendance?.[p] ?? 'Invited';
              return (
                <div key={p} className="flex items-center justify-between gap-2">
                  <div style={{ minWidth: 0 }}>
                    <span className="truncate" style={{ display: 'block', fontSize: 13 }}>
                      {p}
                    </span>
                    {p === meeting.organizer && (
                      <span className="badge badge-primary">Organizer</span>
                    )}
                  </div>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '3px 6px', fontSize: 11 }}
                    value={currentAttendance}
                    aria-label={`Attendance for ${p}`}
                    onChange={(e) =>
                      updateMeeting(meeting.id, {
                        attendance: {
                          ...(meeting.attendance ?? {}),
                          [p]: e.target.value as AttendanceStatus,
                        },
                      })
                    }
                  >
                    <option value="Invited">Invited</option>
                    <option value="Attended">Attended</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Linked Transcript & Structured Notes */}
      <div className="grid grid-cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <Mic size={15} /> Transcript
            </strong>
            {transcript ? (
              <Link to={`/transcripts/${transcript.id}`} className="btn btn-secondary btn-sm">
                Open Editor
              </Link>
            ) : (
              <Link to={`/capture?meetingId=${meeting.id}`} className="btn btn-primary btn-sm">
                Add Transcript
              </Link>
            )}
          </div>
          <div className="card-body">
            {transcript ? (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>
                  {transcript.segments.length} segments • Source: {transcript.sourceType}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                  {transcript.segments.slice(0, 6).map((s) => (
                    <div key={s.id} style={{ fontSize: 12 }}>
                      <span className="mono muted">[{s.timestamp}]</span>{' '}
                      <strong>{s.speaker}:</strong> {s.text}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                No transcript captured or imported for this meeting yet.
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <FileText size={15} /> Structured Notes
            </strong>
            {note ? (
              <Link to={`/notes/${note.id}`} className="btn btn-secondary btn-sm">
                View Full Notes
              </Link>
            ) : (
              <Link to={`/notes-generator?meetingId=${meeting.id}`} className="btn btn-primary btn-sm">
                Generate Notes
              </Link>
            )}
          </div>
          <div className="card-body">
            {note ? (
              <div>
                <p style={{ marginTop: 0 }}>{note.sections.executiveSummary}</p>
                <div className="muted" style={{ fontSize: 12 }}>
                  Format: {note.style.toUpperCase()} • {note.sections.keyDecisions.length} key
                  decisions • {note.sections.actionItemsSummary.length} action highlights
                </div>
              </div>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                No structured meeting notes generated yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Linked Action Items & Decisions */}
      <div className="grid grid-cols-2">
        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <CheckSquare size={15} /> Action Items ({tasks.length})
            </strong>
            <Link to={`/action-items?meetingId=${meeting.id}`} className="btn btn-secondary btn-sm">
              <Plus size={13} /> Manage Tasks
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {tasks.length === 0 ? (
              <div style={{ padding: 16 }} className="muted">
                No action items linked to this meeting.
              </div>
            ) : (
              <table className="table">
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <Link to={`/action-items/${t.id}`} style={{ fontWeight: 600 }}>
                          {t.title}
                        </Link>
                        <div className="muted" style={{ fontSize: 11 }}>
                          {t.assignee} • Due {formatDate(t.deadline, preferences.dateFormat)}
                        </div>
                      </td>
                      <td>
                        <div className="flex gap-1 wrap">
                          <PriorityBadge priority={t.priority} />
                          <TaskStatusBadge status={getEffectiveTaskStatus(t, today)} />
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => toggleTaskComplete(t.id)}
                        >
                          {t.status === 'Completed' ? 'Reopen' : 'Complete'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <Scale size={15} /> Decisions ({decisions.length})
            </strong>
            <Link to={`/decisions?meetingId=${meeting.id}`} className="btn btn-secondary btn-sm">
              <Calendar size={13} /> Decision Register
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {decisions.length === 0 ? (
              <div style={{ padding: 16 }} className="muted">
                No decisions logged for this meeting.
              </div>
            ) : (
              <table className="table">
                <tbody>
                  {decisions.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <strong>{d.title}</strong>
                        <div className="muted" style={{ fontSize: 11 }}>
                          Owner: {d.owner} • {formatDate(d.decisionDate, preferences.dateFormat)}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <DecisionStatusBadge status={d.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Meeting"
        message={`Permanently delete "${meeting.title}"?`}
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          deleteMeeting(meeting.id);
          navigate('/meetings');
        }}
      />
    </div>
  );
};
