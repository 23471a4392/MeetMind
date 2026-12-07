import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  Plus,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Modal } from '../components/Modal';
import { MeetingStatusBadge, TaskStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { getEffectiveTaskStatus } from '../services/analytics';
import { triggerBrowserDownload } from '../services/exportEngine';
import { buildIcsCalendar, getLocalTimeZone } from '../services/icsExport';
import {
  addDays,
  detectMeetingConflicts,
  formatDate,
  formatTime,
  getWeekBounds,
  pad2,
  parseLocalDate,
  toLocalDateKey,
} from '../utils/date';

type CalendarView = 'month' | 'week' | 'day' | 'agenda';

export const CalendarPage: React.FC = () => {
  const { db, preferences, deleteMeeting, notifyToast } = useApp();
  const navigate = useNavigate();
  const timeZone = useMemo(() => getLocalTimeZone(), []);

  const [view, setView] = useState<CalendarView>('month');
  const [cursorDate, setCursorDate] = useState(toLocalDateKey());
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const today = toLocalDateKey();

  const activeMeetings = useMemo(
    () => db.meetings.filter((m) => m.status !== 'Archived'),
    [db.meetings]
  );

  const conflictIds = useMemo(() => {
    const ids = new Set<string>();
    for (const m of activeMeetings) {
      if (detectMeetingConflicts(m, activeMeetings).length > 0) {
        ids.add(m.id);
      }
    }
    return ids;
  }, [activeMeetings]);

  const navigateCursor = (dir: -1 | 1) => {
    const dt = parseLocalDate(cursorDate);
    if (view === 'month') {
      dt.setMonth(dt.getMonth() + dir);
      setCursorDate(toLocalDateKey(dt));
    } else if (view === 'week') {
      setCursorDate(addDays(cursorDate, dir * 7));
    } else {
      setCursorDate(addDays(cursorDate, dir));
    }
  };

  const navRef = useRef(navigateCursor);
  navRef.current = navigateCursor;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (conflictModalOpen || deleteTarget) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navRef.current(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navRef.current(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [conflictModalOpen, deleteTarget]);

  const monthCells = useMemo(() => {
    const dt = parseLocalDate(cursorDate);
    const year = dt.getFullYear();
    const month = dt.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay(); // 0=Sun
    const startCellDate = new Date(year, month, 1 - startOffset);
    const cells: Array<{ dateKey: string; dayNum: number; inMonth: boolean }> = [];
    for (let i = 0; i < 42; i += 1) {
      const cellDt = new Date(startCellDate);
      cellDt.setDate(startCellDate.getDate() + i);
      cells.push({
        dateKey: toLocalDateKey(cellDt),
        dayNum: cellDt.getDate(),
        inMonth: cellDt.getMonth() === month,
      });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const { start } = getWeekBounds(cursorDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursorDate]);

  const cursorDt = parseLocalDate(cursorDate);
  const monthLabel = cursorDt.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const dayMeetings = useMemo(
    () =>
      activeMeetings
        .filter((m) => m.date === cursorDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [activeMeetings, cursorDate]
  );

  const dayTasks = useMemo(
    () => db.tasks.filter((t) => t.deadline === cursorDate),
    [db.tasks, cursorDate]
  );

  const agendaDates = useMemo(() => {
    const dates = new Set<string>();
    activeMeetings.forEach((m) => dates.add(m.date));
    db.tasks.forEach((t) => dates.add(t.deadline));
    return Array.from(dates).sort();
  }, [activeMeetings, db.tasks]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar & Scheduling</h1>
          <p className="page-subtitle">
            View meetings, overlapping schedule conflicts, and action item deadlines across four
            views.
          </p>
        </div>

        <div className="page-actions">
          <div className="tabs" role="tablist" aria-label="Calendar views">
            {(['month', 'week', 'day', 'agenda'] as CalendarView[]).map((v) => (
              <button
                key={v}
                type="button"
                className={`tab-btn ${view === v ? 'active' : ''}`}
                onClick={() => setView(v)}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const ics = buildIcsCalendar(activeMeetings);
              triggerBrowserDownload(
                new Blob([ics], { type: 'text/calendar;charset=utf-8' }),
                `meetmind_schedule_${today}.ics`
              );
              notifyToast('Exported schedule (.ics)', 'success');
            }}
          >
            <Download size={14} /> Export .ics
          </button>
          <Link to="/meetings/new" className="btn btn-primary btn-sm">
            <Plus size={14} /> Schedule Meeting
          </Link>
        </div>
      </div>

      {/* Navigation bar */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div
          className="card-body flex items-center justify-between wrap gap-2"
          style={{ padding: '10px 14px' }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigateCursor(-1)}
              aria-label="Previous period"
              aria-keyshortcuts="ArrowLeft"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCursorDate(today)}
            >
              Today
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigateCursor(1)}
              aria-label="Next period"
              aria-keyshortcuts="ArrowRight"
            >
              <ChevronRight size={14} />
            </button>
            <strong style={{ marginLeft: 8, fontSize: 15 }}>
              {view === 'month'
                ? monthLabel
                : view === 'week'
                  ? `Week of ${formatDate(weekDays[0], preferences.dateFormat)}`
                  : formatDate(cursorDate, preferences.dateFormat)}
            </strong>
          </div>

          <div className="flex items-center gap-2 wrap">
            <span className="badge badge-neutral">
              <Globe size={12} /> {timeZone}
            </span>
            {conflictIds.size > 0 && (
              <button
                type="button"
                className="badge badge-amber"
                style={{ border: 'none', cursor: 'pointer' }}
                onClick={() => setConflictModalOpen(true)}
              >
                <AlertTriangle size={12} /> {conflictIds.size} overlapping meetings
              </button>
            )}
            <span className="badge badge-neutral">
              <CalendarIcon size={12} /> {activeMeetings.length} active meetings
            </span>
          </div>
        </div>
      </div>

      {view === 'month' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(110px, 1fr))',
              borderBottom: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-alt)',
            }}
          >
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div
                key={d}
                style={{
                  padding: '8px 10px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                }}
              >
                {d}
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(110px, 1fr))',
            }}
          >
            {monthCells.map((cell) => {
              const cellMeetings = activeMeetings.filter((m) => m.date === cell.dateKey);
              const cellTasks = db.tasks.filter((t) => t.deadline === cell.dateKey);
              const isToday = cell.dateKey === today;
              return (
                <div
                  key={cell.dateKey}
                  style={{
                    minHeight: 102,
                    padding: 6,
                    borderRight: '1px solid var(--border-subtle)',
                    borderBottom: '1px solid var(--border-subtle)',
                    background: isToday
                      ? 'var(--accent-primary-soft)'
                      : cell.inMonth
                        ? 'var(--bg-surface)'
                        : 'var(--bg-app)',
                    opacity: cell.inMonth ? 1 : 0.65,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setCursorDate(cell.dateKey);
                        setView('day');
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '1px 4px',
                        fontWeight: isToday ? 700 : 500,
                        fontSize: 12,
                        color: isToday ? 'var(--accent-primary)' : 'inherit',
                      }}
                    >
                      {pad2(cell.dayNum)}
                    </button>
                    {cellTasks.length > 0 && (
                      <span className="badge badge-gold" style={{ fontSize: 10 }}>
                        {cellTasks.length} due
                      </span>
                    )}
                  </div>
                  {cellMeetings.slice(0, 2).map((m) => (
                    <Link
                      key={m.id}
                      to={`/meetings/${m.id}`}
                      style={{
                        display: 'block',
                        fontSize: 11,
                        padding: '2px 5px',
                        borderRadius: 3,
                        background: conflictIds.has(m.id)
                          ? 'var(--accent-amber-soft)'
                          : 'var(--bg-surface-alt)',
                        borderLeft: `2px solid ${
                          conflictIds.has(m.id) ? 'var(--accent-amber)' : 'var(--accent-primary)'
                        }`,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={`${m.startTime} ${m.title}`}
                    >
                      {m.startTime} {m.title}
                    </Link>
                  ))}
                  {cellMeetings.length > 2 && (
                    <span className="muted" style={{ fontSize: 10 }}>
                      +{cellMeetings.length - 2} more
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === 'week' && (
        <div className="grid grid-cols-7" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
          {weekDays.map((dayKey) => {
            const list = activeMeetings
              .filter((m) => m.date === dayKey)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            const tasksDue = db.tasks.filter((t) => t.deadline === dayKey);
            return (
              <div key={dayKey} className="card">
                <div className="card-header">
                  <strong style={{ fontSize: 12 }}>
                    {parseLocalDate(dayKey).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </strong>
                </div>
                <div className="card-body" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {list.length === 0 && tasksDue.length === 0 && (
                    <span className="muted" style={{ fontSize: 11 }}>
                      No events
                    </span>
                  )}
                  {list.map((m) => (
                    <Link
                      key={m.id}
                      to={`/meetings/${m.id}`}
                      style={{
                        padding: 6,
                        borderRadius: 4,
                        background: 'var(--bg-app)',
                        borderLeft: `3px solid ${
                          conflictIds.has(m.id) ? 'var(--accent-amber)' : 'var(--accent-primary)'
                        }`,
                        fontSize: 12,
                      }}
                    >
                      <div className="mono muted" style={{ fontSize: 10 }}>
                        {formatTime(m.startTime, preferences.timeFormat)}
                      </div>
                      <strong>{m.title}</strong>
                    </Link>
                  ))}
                  {tasksDue.map((t) => (
                    <Link
                      key={t.id}
                      to={`/action-items/${t.id}`}
                      className="badge badge-gold"
                      style={{ justifyContent: 'flex-start', overflow: 'hidden' }}
                    >
                      Due: {t.title}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'day' && (
        <div className="grid grid-cols-2">
          <div className="card">
            <div className="card-header">
              <strong>Meetings on {formatDate(cursorDate, preferences.dateFormat)}</strong>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/meetings/new')}
              >
                <Plus size={13} /> Add
              </button>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {dayMeetings.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  No meetings scheduled for this day.
                </p>
              ) : (
                dayMeetings.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2"
                    style={{
                      padding: 10,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-app)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <Link to={`/meetings/${m.id}`} style={{ fontWeight: 600 }}>
                        {m.title}
                      </Link>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {formatTime(m.startTime, preferences.timeFormat)} –{' '}
                        {formatTime(m.endTime, preferences.timeFormat)} • {m.organizer}
                        {conflictIds.has(m.id) && (
                          <span className="badge badge-amber" style={{ marginLeft: 6 }}>
                            Conflict
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <MeetingStatusBadge status={m.status} />
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--accent-danger)' }}
                        onClick={() => setDeleteTarget(m.id)}
                        aria-label={`Delete ${m.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <strong>Task Deadlines on {formatDate(cursorDate, preferences.dateFormat)}</strong>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {dayTasks.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  No action item deadlines on this date.
                </p>
              ) : (
                dayTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2"
                    style={{
                      padding: 10,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-app)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <Link to={`/action-items/${t.id}`} style={{ fontWeight: 600 }}>
                        {t.title}
                      </Link>
                      <div className="muted" style={{ fontSize: 12 }}>
                        Assignee: {t.assignee}
                      </div>
                    </div>
                    <TaskStatusBadge status={getEffectiveTaskStatus(t, today)} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {view === 'agenda' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {agendaDates.map((dKey) => {
            const mtgs = activeMeetings.filter((m) => m.date === dKey);
            const tks = db.tasks.filter((t) => t.deadline === dKey);
            return (
              <div key={dKey} className="card">
                <div className="card-header">
                  <strong>{formatDate(dKey, preferences.dateFormat)}</strong>
                  <span className="muted" style={{ fontSize: 12 }}>
                    {mtgs.length} meetings • {tks.length} deadlines
                  </span>
                </div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {mtgs.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-2 wrap">
                      <div>
                        <span className="mono muted" style={{ marginRight: 8 }}>
                          {formatTime(m.startTime, preferences.timeFormat)}
                        </span>
                        <Link to={`/meetings/${m.id}`} style={{ fontWeight: 600 }}>
                          {m.title}
                        </Link>
                      </div>
                      <MeetingStatusBadge status={m.status} />
                    </div>
                  ))}
                  {tks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 wrap">
                      <div>
                        <span className="badge badge-gold" style={{ marginRight: 8 }}>
                          Task Due
                        </span>
                        <Link to={`/action-items/${t.id}`}>{t.title}</Link>
                      </div>
                      <TaskStatusBadge status={getEffectiveTaskStatus(t, today)} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={conflictModalOpen}
        title="Schedule Conflict Details"
        onClose={() => setConflictModalOpen(false)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeMeetings
            .filter((m) => conflictIds.has(m.id))
            .map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2"
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-app)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <Link to={`/meetings/${m.id}`} style={{ fontWeight: 600 }}>
                    {m.title}
                  </Link>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {formatDate(m.date, preferences.dateFormat)} •{' '}
                    {formatTime(m.startTime, preferences.timeFormat)} –{' '}
                    {formatTime(m.endTime, preferences.timeFormat)}
                  </div>
                </div>
                <Link to={`/meetings/${m.id}/edit`} className="btn btn-secondary btn-sm">
                  Reschedule
                </Link>
              </div>
            ))}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Scheduled Meeting"
        message="Delete this meeting from your calendar?"
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMeeting(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
