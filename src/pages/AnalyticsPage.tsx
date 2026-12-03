import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { buildAnalyticsDatasets, computeDashboardKPIs } from '../services/analytics';
import { toLocalDateKey } from '../utils/date';

export const AnalyticsPage: React.FC = () => {
  const { db, preferences } = useApp();
  const today = toLocalDateKey();

  const kpis = useMemo(
    () => computeDashboardKPIs(db.meetings, db.tasks, db.decisions, db.notes, today),
    [db.meetings, db.tasks, db.decisions, db.notes, today]
  );

  const data = useMemo(
    () => buildAnalyticsDatasets(db.meetings, db.tasks, db.decisions, today),
    [db.meetings, db.tasks, db.decisions, today]
  );

  const palette =
    preferences.theme === 'dark'
      ? ['#cfa55b', '#57a17b', '#c47a4b', '#d39d42', '#d96857', '#969b95']
      : ['#c65a35', '#2f6b4f', '#b18a48', '#9d6d1f', '#b23b2a', '#767166'];

  const tooltipStyle = {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-strong)',
    borderRadius: 6,
    color: 'var(--text-primary)',
    fontSize: 12,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Meeting Analytics</h1>
          <p className="page-subtitle">
            All charts compute dynamically from stored meetings, action items, decisions, and notes.
          </p>
        </div>
        <span className="badge badge-emerald">Productivity Score: {kpis.productivityScore}%</span>
      </div>

      <div className="grid grid-cols-2">
        {/* 1. Meetings per week */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">1. Meetings per Week</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.meetingsPerWeek}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="meetings" name="Meetings" fill={palette[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Meeting duration trends */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">2. Meeting Duration Trends (min)</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.meetingsPerWeek}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="avgDuration"
                  name="Avg Duration (m)"
                  stroke={palette[0]}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="totalMinutes"
                  name="Total Minutes"
                  stroke={palette[1]}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Completed vs Pending/Overdue Action Items */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">3. Action Items by Effective Status</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.taskCompletionSplit}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Tasks" radius={[4, 4, 0, 0]}>
                  {data.taskCompletionSplit.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === 'Completed'
                          ? palette[1]
                          : entry.name === 'Overdue'
                            ? palette[4]
                            : palette[idx % palette.length]
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Tasks by Priority */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">4. Tasks by Priority</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.tasksByPriority}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="priority" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="count" name="Total" fill={palette[2]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill={palette[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Meetings by Category */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">5. Meetings by Category</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.meetingsByCategory}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={78}
                  label={({ category, count }) => `${category} (${count})`}
                >
                  {data.meetingsByCategory.map((entry, idx) => (
                    <Cell key={entry.category} fill={palette[idx % palette.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Participant Involvement */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">6. Participant Involvement</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.participantInvolvement}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                  tickFormatter={(v: string) => v.split(' ')[0]}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="meetings" name="Meetings" fill={palette[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="tasks" name="Tasks" fill={palette[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7. Decision Distribution */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">7. Decision Distribution</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.decisionDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Decisions" fill={palette[2]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 8. Productivity Trends */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">8. Productivity Score Trend</strong>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.productivityTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Productivity Score"
                  stroke={palette[0]}
                  fill={palette[0]}
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
