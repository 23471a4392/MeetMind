import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  CheckSquare,
  Columns3,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Table2,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { PriorityBadge, TaskStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { getEffectiveTaskStatus } from '../services/analytics';
import type { ActionItem, TaskPriority, TaskStatus } from '../types';
import { addDays, formatDate, toLocalDateKey } from '../utils/date';

const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const BASE_STATUSES: Array<ActionItem['status']> = [
  'Not Started',
  'In Progress',
  'Under Review',
  'Completed',
];
const ALL_STATUSES: TaskStatus[] = [
  'Not Started',
  'In Progress',
  'Under Review',
  'Overdue',
  'Completed',
];

export const ActionItemsPage: React.FC = () => {
  const { db, preferences, createTask, updateTask, deleteTask, toggleTaskComplete } = useApp();
  const [searchParams] = useSearchParams();
  const today = toLocalDateKey();

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [deadlineFilter, setDeadlineFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'deadline-asc' | 'deadline-desc' | 'priority'>('deadline-asc');

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ActionItem | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formAssignee, setFormAssignee] = useState('Elena Vance');
  const [formPriority, setFormPriority] = useState<TaskPriority>('Medium');
  const [formDeadline, setFormDeadline] = useState(addDays(today, 3));
  const [formStatus, setFormStatus] = useState<ActionItem['status']>('Not Started');
  const [formMeetingId, setFormMeetingId] = useState(searchParams.get('meetingId') ?? '');
  const [formError, setFormError] = useState('');

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const assignees = useMemo(
    () =>
      Array.from(
        new Set([...db.participants.map((p) => p.name), ...db.tasks.map((t) => t.assignee)])
      ).filter(Boolean),
    [db.participants, db.tasks]
  );

  const meetingMap = useMemo(
    () => new Map(db.meetings.map((m) => [m.id, m.title])),
    [db.meetings]
  );

  const priorityRank: Record<TaskPriority, number> = {
    Urgent: 0,
    High: 1,
    Medium: 2,
    Low: 3,
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const meetingParam = searchParams.get('meetingId');
    return db.tasks
      .filter((t) => {
        if (meetingParam && t.meetingId !== meetingParam) return false;
        const eff = getEffectiveTaskStatus(t, today);
        if (assigneeFilter !== 'all' && t.assignee !== assigneeFilter) return false;
        if (statusFilter !== 'all' && eff !== statusFilter) return false;
        if (deadlineFilter === 'overdue' && eff !== 'Overdue') return false;
        if (deadlineFilter === 'today' && t.deadline !== today) return false;
        if (deadlineFilter === 'week' && (t.deadline < today || t.deadline > addDays(today, 7)))
          return false;
        if (q) {
          const hay = `${t.title} ${t.description} ${t.assignee} ${t.priority}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return priorityRank[a.priority] - priorityRank[b.priority];
        if (sortBy === 'deadline-desc') return b.deadline.localeCompare(a.deadline);
        return a.deadline.localeCompare(b.deadline);
      });
  }, [db.tasks, search, assigneeFilter, deadlineFilter, statusFilter, sortBy, today, searchParams]);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDesc('');
    setFormAssignee(assignees[0] || 'Elena Vance');
    setFormPriority('Medium');
    setFormDeadline(addDays(today, 3));
    setFormStatus('Not Started');
    setFormMeetingId(searchParams.get('meetingId') ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task: ActionItem) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDesc(task.description);
    setFormAssignee(task.assignee);
    setFormPriority(task.priority);
    setFormDeadline(task.deadline);
    setFormStatus(task.status);
    setFormMeetingId(task.meetingId ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (!formDeadline) {
      setFormError('Deadline is required.');
      return;
    }
    if (editingTask) {
      updateTask(editingTask.id, {
        title: formTitle,
        description: formDesc,
        assignee: formAssignee,
        priority: formPriority,
        deadline: formDeadline,
        status: formStatus,
        meetingId: formMeetingId || undefined,
      });
    } else {
      createTask({
        title: formTitle,
        description: formDesc,
        assignee: formAssignee,
        priority: formPriority,
        deadline: formDeadline,
        status: formStatus,
        meetingId: formMeetingId || undefined,
      });
    }
    setModalOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Action Item Intelligence</h1>
          <p className="page-subtitle">
            Track responsibilities across Kanban and Table views. Tasks past their deadline
            automatically compute as Overdue.
          </p>
        </div>

        <div className="page-actions">
          <div className="tabs" role="tablist" aria-label="Task view mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <Table2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Table
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
            >
              <Columns3 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Kanban
            </button>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
            <Plus size={14} /> New Action Item
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-search">
          <Search size={14} />
          <input
            type="search"
            className="input"
            placeholder="Search tasks or assignees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search action items"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 140 }}
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          aria-label="Filter by assignee"
        >
          <option value="all">All Assignees</option>
          {assignees.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 135 }}
          value={deadlineFilter}
          onChange={(e) => setDeadlineFilter(e.target.value)}
          aria-label="Filter by deadline"
        >
          <option value="all">Any Deadline</option>
          <option value="overdue">Overdue Only</option>
          <option value="today">Due Today</option>
          <option value="week">Next 7 Days</option>
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 135 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 135 }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label="Sort tasks"
        >
          <option value="deadline-asc">Earliest Deadline</option>
          <option value="deadline-desc">Latest Deadline</option>
          <option value="priority">Highest Priority</option>
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No matching action items"
          description="Adjust your filters or create a new action item to track ownership."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
              <Plus size={14} /> New Action Item
            </button>
          }
        />
      ) : viewMode === 'table' ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Meeting</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((t) => {
                const eff = getEffectiveTaskStatus(t, today);
                return (
                  <tr key={t.id}>
                    <td>
                      <Link to={`/action-items/${t.id}`} style={{ fontWeight: 600 }}>
                        {t.title}
                      </Link>
                      {t.description && (
                        <div className="muted truncate" style={{ maxWidth: 280, fontSize: 11 }}>
                          {t.description}
                        </div>
                      )}
                    </td>
                    <td>{t.assignee}</td>
                    <td>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {formatDate(t.deadline, preferences.dateFormat)}
                    </td>
                    <td>
                      <TaskStatusBadge status={eff} />
                    </td>
                    <td style={{ maxWidth: 180 }} className="truncate">
                      {t.meetingId && meetingMap.get(t.meetingId) ? (
                        <Link to={`/meetings/${t.meetingId}`} style={{ fontSize: 12 }}>
                          {meetingMap.get(t.meetingId)}
                        </Link>
                      ) : (
                        <span className="muted">Standalone</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-1" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title={t.status === 'Completed' ? 'Reopen task' : 'Mark completed'}
                          aria-label={t.status === 'Completed' ? `Reopen ${t.title}` : `Complete ${t.title}`}
                          onClick={() => toggleTaskComplete(t.id)}
                        >
                          {t.status === 'Completed' ? (
                            <RotateCcw size={14} />
                          ) : (
                            <CheckCircle2 size={14} style={{ color: 'var(--accent-emerald)' }} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title="Edit task"
                          aria-label={`Edit ${t.title}`}
                          onClick={() => openEditModal(t)}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ color: 'var(--accent-danger)' }}
                          title="Delete task"
                          aria-label={`Delete ${t.title}`}
                          onClick={() => setDeleteId(t.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="kanban-board">
          {ALL_STATUSES.map((colStatus) => {
            const colItems = filteredTasks.filter(
              (t) => getEffectiveTaskStatus(t, today) === colStatus
            );
            return (
              <div key={colStatus} className="kanban-col">
                <div className="kanban-col-header">
                  <span>{colStatus}</span>
                  <span className="badge badge-neutral">{colItems.length}</span>
                </div>
                {colItems.map((t) => (
                  <div key={t.id} className="kanban-card">
                    <div className="flex items-center justify-between gap-1">
                      <PriorityBadge priority={t.priority} />
                      <span className="mono muted" style={{ fontSize: 11 }}>
                        {formatDate(t.deadline, preferences.dateFormat)}
                      </span>
                    </div>
                    <Link to={`/action-items/${t.id}`} style={{ fontWeight: 600, fontSize: 13 }}>
                      {t.title}
                    </Link>
                    <div className="muted" style={{ fontSize: 11 }}>
                      Assignee: {t.assignee}
                    </div>
                    <div className="flex items-center justify-between gap-1" style={{ marginTop: 4 }}>
                      <select
                        className="select"
                        style={{ padding: '3px 6px', fontSize: 11 }}
                        value={t.status}
                        aria-label={`Change status for ${t.title}`}
                        onChange={(e) =>
                          updateTask(t.id, { status: e.target.value as ActionItem['status'] })
                        }
                      >
                        {BASE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ minHeight: 26, minWidth: 26 }}
                        onClick={() => openEditModal(t)}
                        aria-label={`Edit ${t.title}`}
                      >
                        <Edit3 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editingTask ? 'Edit Action Item' : 'Create Action Item'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSaveTask}>
          <div className="form-group">
            <label className="form-label" htmlFor="task-title">
              Task Title *
            </label>
            <input
              id="task-title"
              className="input"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="task-desc">
              Description
            </label>
            <textarea
              id="task-desc"
              className="textarea"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="task-assignee">
                Assigned Person
              </label>
              <select
                id="task-assignee"
                className="select"
                value={formAssignee}
                onChange={(e) => setFormAssignee(e.target.value)}
              >
                {assignees.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="task-priority">
                Priority
              </label>
              <select
                id="task-priority"
                className="select"
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="task-deadline">
                Deadline *
              </label>
              <input
                id="task-deadline"
                type="date"
                className="input"
                value={formDeadline}
                onChange={(e) => setFormDeadline(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="task-status">
                Status
              </label>
              <select
                id="task-status"
                className="select"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as ActionItem['status'])}
              >
                {BASE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="task-meeting">
              Related Meeting
            </label>
            <select
              id="task-meeting"
              className="select"
              value={formMeetingId}
              onChange={(e) => setFormMeetingId(e.target.value)}
            >
              <option value="">Standalone Task</option>
              {db.meetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.date})
                </option>
              ))}
            </select>
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div className="flex justify-between gap-2" style={{ marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTask ? 'Save Changes' : 'Create Action Item'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Action Item"
        message="Are you sure you want to delete this action item permanently?"
        confirmLabel="Delete Task"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteTask(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};
