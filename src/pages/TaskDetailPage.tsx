import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw, Save, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PriorityBadge, TaskStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { getEffectiveTaskStatus } from '../services/analytics';
import type { ActionItem, TaskPriority } from '../types';
import { formatDate, toLocalDateKey } from '../utils/date';

export const TaskDetailPage: React.FC = () => {
  const { id } = useParams();
  const { db, preferences, updateTask, deleteTask, toggleTaskComplete } = useApp();
  const navigate = useNavigate();

  const task = useMemo(() => db.tasks.find((t) => t.id === id), [db.tasks, id]);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [assignee, setAssignee] = useState(task?.assignee ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'Medium');
  const [deadline, setDeadline] = useState(task?.deadline ?? toLocalDateKey());
  const [status, setStatus] = useState<ActionItem['status']>(task?.status ?? 'Not Started');
  const [meetingId, setMeetingId] = useState(task?.meetingId ?? '');
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!task) {
    return (
      <div className="card">
        <div className="card-body">
          <h1 className="page-title">Action Item Not Found</h1>
          <Link to="/action-items" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to Action Items
          </Link>
        </div>
      </div>
    );
  }

  const today = toLocalDateKey();
  const effectiveStatus = getEffectiveTaskStatus({ status, deadline }, today);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    updateTask(task.id, {
      title,
      description,
      assignee,
      priority,
      deadline,
      status,
      meetingId: meetingId || undefined,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2 wrap" style={{ marginBottom: 4 }}>
            <Link to="/action-items" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
              <ArrowLeft size={14} /> Action Items
            </Link>
            <PriorityBadge priority={priority} />
            <TaskStatusBadge status={effectiveStatus} />
          </div>
          <h1 className="page-title">{task.title}</h1>
          <p className="page-subtitle">
            Created {formatDate(task.createdAt.slice(0, 10), preferences.dateFormat)} • Assigned to{' '}
            {task.assignee}
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              toggleTaskComplete(task.id);
              setStatus(task.status === 'Completed' ? 'In Progress' : 'Completed');
            }}
          >
            {task.status === 'Completed' ? (
              <>
                <RotateCcw size={14} /> Reopen Task
              </>
            ) : (
              <>
                <CheckCircle2 size={14} /> Mark Completed
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="card">
        <div className="card-body">
          <div className="form-group">
            <label className="form-label" htmlFor="td-title">
              Title
            </label>
            <input
              id="td-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="td-desc">
              Description
            </label>
            <textarea
              id="td-desc"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="td-assignee">
                Assignee
              </label>
              <input
                id="td-assignee"
                className="input"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="td-priority">
                Priority
              </label>
              <select
                id="td-priority"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="td-deadline">
                Deadline
              </label>
              <input
                id="td-deadline"
                type="date"
                className="input"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="td-status">
                Status
              </label>
              <select
                id="td-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as ActionItem['status'])}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Under Review">Under Review</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="td-meeting">
              Related Meeting
            </label>
            <select
              id="td-meeting"
              className="select"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
            >
              <option value="">Standalone Task</option>
              {db.meetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.date})
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary">
            <Save size={14} /> Save Task Changes
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Action Item"
        message={`Delete "${task.title}"?`}
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          deleteTask(task.id);
          navigate('/action-items');
        }}
      />
    </div>
  );
};
