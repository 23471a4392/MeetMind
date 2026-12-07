import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  Calendar as CalendarIcon,
  Copy,
  Edit3,
  List,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { MeetingStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import type { MeetingStatus, MeetingType } from '../types';
import { calculateDurationMinutes, formatDate, formatTime } from '../utils/date';

const MEETING_TYPES: MeetingType[] = [
  'Product Review',
  'Engineering Sync',
  'Client Call',
  'Sprint Planning',
  'Executive Briefing',
  'Design Critique',
  '1:1 Check-in',
  'Retrospective',
];

const MEETING_STATUSES: MeetingStatus[] = [
  'Scheduled',
  'In Progress',
  'Completed',
  'Cancelled',
  'Archived',
];

export const MeetingsPage: React.FC = () => {
  const { db, preferences, duplicateMeeting, archiveMeeting, deleteMeeting } = useApp();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 150);
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title'>('date-desc');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return db.meetings
      .filter((m) => {
        if (statusFilter === 'active' && m.status === 'Archived') return false;
        if (statusFilter !== 'all' && statusFilter !== 'active' && m.status !== statusFilter)
          return false;
        if (typeFilter !== 'all' && m.meetingType !== typeFilter) return false;
        if (q) {
          const hay = `${m.title} ${m.description} ${m.organizer} ${m.participants.join(' ')} ${m.tags.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'date-asc')
          return `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
        return `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`);
      });
  }, [db.meetings, debouncedSearch, statusFilter, typeFilter, sortBy]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const m of filtered) {
      const list = map.get(m.date) ?? [];
      list.push(m);
      map.set(m.date, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Meetings</h1>
          <p className="page-subtitle">
            Schedule, inspect, duplicate, archive, and link transcripts and decisions.
          </p>
        </div>

        <div className="page-actions">
          <div className="tabs" role="tablist" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              List
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <CalendarIcon size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Grouped Calendar
            </button>
          </div>
          <Link to="/meetings/new" className="btn btn-primary btn-sm">
            <Plus size={14} /> Create Meeting
          </Link>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-search">
          <Search size={14} />
          <input
            type="search"
            className="input"
            placeholder="Search title, organizer, participant, or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search meetings"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 140 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="active">Active (Excl. Archived)</option>
          <option value="all">All Statuses</option>
          {MEETING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 150 }}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by meeting type"
        >
          <option value="all">All Types</option>
          {MEETING_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 145 }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label="Sort meetings"
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching meetings"
          description="Try clearing your filters or create a new meeting to get started."
          action={
            <Link to="/meetings/new" className="btn btn-primary btn-sm">
              <Plus size={14} /> Create Meeting
            </Link>
          }
        />
      ) : viewMode === 'list' ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Meeting</th>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Organizer</th>
                <th>Participants</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td>
                    <Link to={`/meetings/${m.id}`} style={{ fontWeight: 600 }}>
                      {m.title}
                    </Link>
                    <div className="muted" style={{ fontSize: 11, maxWidth: 320 }} title={m.description}>
                      {m.tags.map((tag) => `#${tag}`).join(' ')}
                    </div>
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    <div>{formatDate(m.date, preferences.dateFormat)}</div>
                    <div className="muted">
                      {formatTime(m.startTime, preferences.timeFormat)} –{' '}
                      {formatTime(m.endTime, preferences.timeFormat)} (
                      {calculateDurationMinutes(m.startTime, m.endTime)}m)
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{m.meetingType}</span>
                  </td>
                  <td>{m.organizer}</td>
                  <td>{m.participants.length}</td>
                  <td>
                    <MeetingStatusBadge status={m.status} />
                  </td>
                  <td>
                    <div className="flex items-center gap-1" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        title="Edit meeting"
                        aria-label={`Edit ${m.title}`}
                        onClick={() => navigate(`/meetings/${m.id}/edit`)}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        title="Duplicate meeting"
                        aria-label={`Duplicate ${m.title}`}
                        onClick={() => duplicateMeeting(m.id)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        title={m.status === 'Archived' ? 'Unarchive meeting' : 'Archive meeting'}
                        aria-label={`Archive ${m.title}`}
                        onClick={() => archiveMeeting(m.id)}
                      >
                        <Archive size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--accent-danger)' }}
                        title="Delete meeting"
                        aria-label={`Delete ${m.title}`}
                        onClick={() => setDeleteTargetId(m.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {groupedByDate.map(([dateKey, items]) => (
            <div key={dateKey} className="card">
              <div className="card-header">
                <strong>{formatDate(dateKey, preferences.dateFormat)}</strong>
                <span className="badge badge-neutral">{items.length} meetings</span>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {items.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 wrap"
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
                        {formatTime(m.startTime, preferences.timeFormat)} –{' '}
                        {formatTime(m.endTime, preferences.timeFormat)} • {m.meetingType} •{' '}
                        {m.organizer}
                      </div>
                    </div>
                    <MeetingStatusBadge status={m.status} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete Meeting"
        message="Are you sure you want to permanently delete this meeting? Linked tasks and decisions will remain in the workspace as standalone records."
        confirmLabel="Delete Meeting"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) deleteMeeting(deleteTargetId);
          setDeleteTargetId(null);
        }}
      />
    </div>
  );
};
