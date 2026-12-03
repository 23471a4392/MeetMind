import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BarChart2,
  Calendar,
  CheckCircle2,
  Clock,
  FileDown,
  Mic,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MeetingStatusBadge, PriorityBadge, TaskStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import {
  buildAnalyticsDatasets,
  computeDashboardKPIs,
  getEffectiveTaskStatus,
} from '../services/analytics';
import {
  calculateDurationMinutes,
  formatDate,
  formatRelativeTimestamp,
  formatTime,
  toLocalDateKey,
} from '../utils/date';

export const DashboardPage: React.FC = () => {
  const { db, preferences, currentUser, toggleTaskComplete } = useApp();
  const navigate = useNavigate();
  const today = toLocalDateKey();

  const kpis = useMemo(
    () => computeDashboardKPIs(db.meetings, db.tasks, db.decisions, db.notes, today),
    [db.meetings, db.tasks, db.decisions, db.notes, today]
  );

  const charts = useMemo(
    () => buildAnalyticsDatasets(db.meetings, db.tasks, db.decisions, today),
    [db.meetings, db.tasks, db.decisions, today]
  );

  const upcomingMeetings = useMemo(
    () =>
      db.meetings
        .filter((m) => m.status === 'Scheduled' && m.date >= today)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
        .slice(0, 5),
    [db.meetings, today]
  );

  const recentMeetings = useMemo(
    () =>
      db.meetings
        .filter((m) => m.status === 'Completed' || m.date < today)
        .filter((m) => m.status !== 'Archived')
        .sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`))
        .slice(0, 5),
    [db.meetings, today]
  );

  const pendingTasks = useMemo(
    () =>
      db.tasks
        .filter((t) => t.status !== 'Completed')
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 6),
    [db.tasks]
  );

  const recentActivity = useMemo(() => {
    const items = [
      ...db.notifications.slice(0, 4).map((n) => ({
        id: n.id,
        title: n.title,
        detail: n.message,
        time: formatRelativeTimestamp(n.createdAt),
        path: n.relatedPath || '/notifications',
      })),
    ];
    return items;
  }, [db.notifications]);

  const accentPrimary = preferences.theme === 'dark' ? '#cfa55b' : '#c65a35';
  const accentEmerald = preferences.theme === 'dark' ? '#57a17b' : '#2f6b4f';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Workspace Overview{currentUser ? ` — ${currentUser.name.split(' ')[0]}` : ''}
          </h1>
          <p className="page-subtitle">
            Live meeting intelligence, execution tracking, and productivity metrics computed from
            local workspace records.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/capture')}
          >
            <Mic size={14} /> Capture Studio
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/notes-generator')}
          >
            <Sparkles size={14} /> Generate Notes
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/reports')}
          >
            <FileDown size={14} /> Export Report
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/meetings/new')}
          >
            <Plus size={14} /> New Meeting
          </button>
        </div>
      </div>

      {/* 8 Required KPI Figures */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">
            <span>Total Meetings</span>
            <Users size={15} />
          </div>
          <div className="stat-value" data-testid="kpi-total-meetings">{kpis.totalMeetings}</div>
          <div className="stat-meta">{kpis.meetingsThisWeek} scheduled this week</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Meetings This Week</span>
            <Calendar size={15} />
          </div>
          <div className="stat-value" data-testid="kpi-week-meetings">{kpis.meetingsThisWeek}</div>
          <div className="stat-meta">Avg duration: {kpis.averageDurationMinutes} min</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Action Items</span>
            <CheckCircle2 size={15} />
          </div>
          <div className="stat-value" data-testid="kpi-total-tasks">{kpis.totalTasks}</div>
          <div className="stat-meta">
            {kpis.completedTasks} completed • {kpis.pendingTasks} pending
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Productivity Score</span>
            <BarChart2 size={15} />
          </div>
          <div className="stat-value" data-testid="kpi-productivity">{kpis.productivityScore}%</div>
          <div className="stat-meta" style={{ color: kpis.overdueTasks > 0 ? 'var(--accent-danger)' : undefined }}>
            {kpis.overdueTasks} overdue tasks
          </div>
        </div>
      </div>

      {/* Secondary Exact Breakdown Bar */}
      <div className="grid grid-cols-4" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-body" style={{ padding: '10px 14px' }}>
            <div className="muted" style={{ fontSize: 11 }}>Pending Tasks</div>
            <strong style={{ fontSize: 16 }}>{kpis.pendingTasks}</strong>
          </div>
        </div>
        <div className="card">
          <div className="card-body" style={{ padding: '10px 14px' }}>
            <div className="muted" style={{ fontSize: 11 }}>Completed Tasks</div>
            <strong style={{ fontSize: 16, color: 'var(--accent-emerald)' }}>{kpis.completedTasks}</strong>
          </div>
        </div>
        <div className="card">
          <div className="card-body" style={{ padding: '10px 14px' }}>
            <div className="muted" style={{ fontSize: 11 }}>Overdue Tasks</div>
            <strong style={{ fontSize: 16, color: kpis.overdueTasks > 0 ? 'var(--accent-danger)' : undefined }}>
              {kpis.overdueTasks}
            </strong>
          </div>
        </div>
        <div className="card">
          <div className="card-body" style={{ padding: '10px 14px' }}>
            <div className="muted" style={{ fontSize: 11 }}>Avg Meeting Duration</div>
            <strong style={{ fontSize: 16 }}>{kpis.averageDurationMinutes} min</strong>
          </div>
        </div>
      </div>

      {/* Productivity Charts */}
      <div className="grid grid-cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar size={15} /> Meetings & Duration by Week
            </h2>
            <Link to="/analytics" className="btn btn-ghost btn-sm">
              Full Analytics
            </Link>
          </div>
          <div className="card-body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.meetingsPerWeek}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 6,
                    color: 'var(--text-primary)',
                  }}
                />
                <Bar dataKey="meetings" name="Meetings" fill={accentPrimary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <CheckCircle2 size={15} /> Action Item Status Distribution
            </h2>
            <Link to="/action-items" className="btn btn-ghost btn-sm">
              Manage Tasks
            </Link>
          </div>
          <div className="card-body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.taskCompletionSplit}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 6,
                    color: 'var(--text-primary)',
                  }}
                />
                <Bar dataKey="count" name="Tasks" fill={accentEmerald} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming & Recent Meetings */}
      <div className="grid grid-cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Clock size={15} /> Upcoming Meetings
            </h2>
            <Link to="/calendar" className="btn btn-ghost btn-sm">
              Calendar
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {upcomingMeetings.length === 0 ? (
              <div style={{ padding: 16 }} className="muted">
                No upcoming scheduled meetings.{' '}
                <Link to="/meetings/new" style={{ color: 'var(--accent-primary)' }}>
                  Schedule one
                </Link>
              </div>
            ) : (
              <table className="table">
                <tbody>
                  {upcomingMeetings.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <Link to={`/meetings/${m.id}`} style={{ fontWeight: 600 }}>
                          {m.title}
                        </Link>
                        <div className="muted" style={{ fontSize: 11 }}>
                          {formatDate(m.date, preferences.dateFormat)} •{' '}
                          {formatTime(m.startTime, preferences.timeFormat)} (
                          {calculateDurationMinutes(m.startTime, m.endTime)}m)
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <MeetingStatusBadge status={m.status} />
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
            <h2 className="card-title">
              <Users size={15} /> Recent Meetings
            </h2>
            <Link to="/meetings" className="btn btn-ghost btn-sm">
              All Meetings
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentMeetings.length === 0 ? (
              <div style={{ padding: 16 }} className="muted">
                No completed or past meetings yet.
              </div>
            ) : (
              <table className="table">
                <tbody>
                  {recentMeetings.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <Link to={`/meetings/${m.id}`} style={{ fontWeight: 600 }}>
                          {m.title}
                        </Link>
                        <div className="muted" style={{ fontSize: 11 }}>
                          {formatDate(m.date, preferences.dateFormat)} • {m.participants.length}{' '}
                          participants
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <MeetingStatusBadge status={m.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Pending Action Items & Recent Activity */}
      <div className="grid grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <AlertCircle size={15} /> Pending & Overdue Action Items
            </h2>
            <Link to="/action-items" className="btn btn-ghost btn-sm">
              View Board
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {pendingTasks.length === 0 ? (
              <div style={{ padding: 16 }} className="muted">
                All action items are completed!
              </div>
            ) : (
              <table className="table">
                <tbody>
                  {pendingTasks.map((t) => {
                    const eff = getEffectiveTaskStatus(t, today);
                    return (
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
                          <div className="flex items-center gap-1 wrap">
                            <PriorityBadge priority={t.priority} />
                            <TaskStatusBadge status={eff} />
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => toggleTaskComplete(t.id)}
                          >
                            Done
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
            <Link to="/notifications" className="btn btn-ghost btn-sm">
              All Events
            </Link>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentActivity.length === 0 ? (
              <div className="muted">No recent workspace events recorded.</div>
            ) : (
              recentActivity.map((act) => (
                <Link
                  key={act.id}
                  to={act.path}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-app)',
                    border: '1px solid var(--border-subtle)',
                    display: 'block',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong style={{ fontSize: 13 }}>{act.title}</strong>
                    <span className="muted" style={{ fontSize: 11 }}>
                      {act.time}
                    </span>
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {act.detail}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
