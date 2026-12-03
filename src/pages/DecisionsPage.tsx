import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Edit3, History, Plus, Scale, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { DecisionStatusBadge, ImpactBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { DecisionImpact, DecisionRecord, DecisionStatus } from '../types';
import { formatDate, toLocalDateKey } from '../utils/date';

const IMPACTS: DecisionImpact[] = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES: DecisionStatus[] = ['Proposed', 'Approved', 'Implemented', 'Revisited'];

export const DecisionsPage: React.FC = () => {
  const { db, preferences, createDecision, updateDecision, deleteDecision } = useApp();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [meetingFilter, setMeetingFilter] = useState(searchParams.get('meetingId') ?? 'all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DecisionRecord | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formOwner, setFormOwner] = useState('Elena Vance');
  const [formDate, setFormDate] = useState(toLocalDateKey());
  const [formImpact, setFormImpact] = useState<DecisionImpact>('High');
  const [formStatus, setFormStatus] = useState<DecisionStatus>('Approved');
  const [formMeetingId, setFormMeetingId] = useState('');
  const [formNote, setFormNote] = useState('');

  const [historyTarget, setHistoryTarget] = useState<DecisionRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const meetingMap = useMemo(
    () => new Map(db.meetings.map((m) => [m.id, m.title])),
    [db.meetings]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.decisions
      .filter((d) => {
        if (meetingFilter !== 'all' && d.meetingId !== meetingFilter) return false;
        if (statusFilter !== 'all' && d.status !== statusFilter) return false;
        if (q && !`${d.title} ${d.description} ${d.owner}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.decisionDate.localeCompare(a.decisionDate));
  }, [db.decisions, search, meetingFilter, statusFilter]);

  const openNew = () => {
    setEditing(null);
    setFormTitle('');
    setFormDesc('');
    setFormOwner(db.participants[0]?.name || 'Elena Vance');
    setFormDate(toLocalDateKey());
    setFormImpact('High');
    setFormStatus('Approved');
    setFormMeetingId(meetingFilter !== 'all' ? meetingFilter : '');
    setFormNote('');
    setModalOpen(true);
  };

  const openEdit = (d: DecisionRecord) => {
    setEditing(d);
    setFormTitle(d.title);
    setFormDesc(d.description);
    setFormOwner(d.owner);
    setFormDate(d.decisionDate);
    setFormImpact(d.impact);
    setFormStatus(d.status);
    setFormMeetingId(d.meetingId ?? '');
    setFormNote('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    if (editing) {
      updateDecision(
        editing.id,
        {
          title: formTitle,
          description: formDesc,
          owner: formOwner,
          decisionDate: formDate,
          impact: formImpact,
          status: formStatus,
          meetingId: formMeetingId || undefined,
        },
        formNote || undefined
      );
    } else {
      createDecision({
        title: formTitle,
        description: formDesc,
        owner: formOwner,
        decisionDate: formDate,
        impact: formImpact,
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
          <h1 className="page-title">Decision Tracker</h1>
          <p className="page-subtitle">
            Maintain an auditable register of approved decisions, owners, business impact, and
            revision history.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
          <Plus size={14} /> Log Decision
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar-search">
          <Search size={14} />
          <input
            type="search"
            className="input"
            placeholder="Search decisions, rationale, or owners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search decisions"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 180 }}
          value={meetingFilter}
          onChange={(e) => setMeetingFilter(e.target.value)}
          aria-label="Filter decisions by meeting"
        >
          <option value="all">All Meetings</option>
          {db.meetings.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 140 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter decisions by status"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="No decisions match your filters"
          description="Log a decision from any meeting or clear your current search filter."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
              <Plus size={14} /> Log Decision
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Decision</th>
                <th>Owner</th>
                <th>Date</th>
                <th>Impact</th>
                <th>Status</th>
                <th>Meeting</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.title}</strong>
                    <div className="muted" style={{ fontSize: 12, maxWidth: 340 }}>
                      {d.description}
                    </div>
                  </td>
                  <td>{d.owner}</td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {formatDate(d.decisionDate, preferences.dateFormat)}
                  </td>
                  <td>
                    <ImpactBadge impact={d.impact} />
                  </td>
                  <td>
                    <DecisionStatusBadge status={d.status} />
                  </td>
                  <td style={{ maxWidth: 180 }} className="truncate">
                    {d.meetingId && meetingMap.get(d.meetingId) ? (
                      <Link to={`/meetings/${d.meetingId}`} style={{ fontSize: 12 }}>
                        {meetingMap.get(d.meetingId)}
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
                        title="View decision history"
                        aria-label={`History for ${d.title}`}
                        onClick={() => setHistoryTarget(d)}
                      >
                        <History size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        title="Edit decision"
                        aria-label={`Edit ${d.title}`}
                        onClick={() => openEdit(d)}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--accent-danger)' }}
                        title="Delete decision"
                        aria-label={`Delete ${d.title}`}
                        onClick={() => setDeleteId(d.id)}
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
      )}

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Decision' : 'Log New Decision'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label" htmlFor="dec-title">
              Decision Title *
            </label>
            <input
              id="dec-title"
              className="input"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="dec-desc">
              Description & Rationale
            </label>
            <textarea
              id="dec-desc"
              className="textarea"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="dec-owner">
                Decision Owner
              </label>
              <input
                id="dec-owner"
                className="input"
                value={formOwner}
                onChange={(e) => setFormOwner(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="dec-date">
                Decision Date
              </label>
              <input
                id="dec-date"
                type="date"
                className="input"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="dec-impact">
                Impact
              </label>
              <select
                id="dec-impact"
                className="select"
                value={formImpact}
                onChange={(e) => setFormImpact(e.target.value as DecisionImpact)}
              >
                {IMPACTS.map((im) => (
                  <option key={im} value={im}>
                    {im}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="dec-status">
                Status
              </label>
              <select
                id="dec-status"
                className="select"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as DecisionStatus)}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="dec-meeting">
              Meeting Reference
            </label>
            <select
              id="dec-meeting"
              className="select"
              value={formMeetingId}
              onChange={(e) => setFormMeetingId(e.target.value)}
            >
              <option value="">Standalone Decision</option>
              {db.meetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.date})
                </option>
              ))}
            </select>
          </div>
          {editing && (
            <div className="form-group">
              <label className="form-label" htmlFor="dec-history-note">
                Revision History Note (optional)
              </label>
              <input
                id="dec-history-note"
                className="input"
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="Reason for update..."
              />
            </div>
          )}
          <div className="flex justify-between gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Changes' : 'Log Decision'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(historyTarget)}
        title={`Decision History — ${historyTarget?.title ?? ''}`}
        onClose={() => setHistoryTarget(null)}
      >
        {historyTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {historyTarget.history.map((h, idx) => (
              <div
                key={idx}
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-app)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="mono muted" style={{ fontSize: 11 }}>
                  {formatDate(h.date, preferences.dateFormat)}
                </div>
                <div>{h.note}</div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Decision"
        message="Permanently delete this decision from the register?"
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteDecision(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};
