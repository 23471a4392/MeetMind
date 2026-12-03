import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Copy, FileText, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../context/AppContext';
import { formatRelativeTimestamp } from '../utils/date';

export const NotesLibraryPage: React.FC = () => {
  const { id } = useParams();
  const { db, deleteNote, notifyToast } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.notes.filter((n) => {
      if (styleFilter !== 'all' && n.style !== styleFilter) return false;
      if (q && !`${n.meetingTitle} ${n.markdownContent}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [db.notes, search, styleFilter]);

  const activeNote = useMemo(
    () => (id ? db.notes.find((n) => n.id === id) : filtered[0]),
    [db.notes, id, filtered]
  );

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notifyToast('Copied notes to clipboard', 'success');
    } catch {
      notifyToast('Clipboard unavailable', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notes Library</h1>
          <p className="page-subtitle">
            Browse, search, copy, and manage structured meeting notes across your workspace.
          </p>
        </div>
        <Link to="/notes-generator" className="btn btn-primary btn-sm">
          <Plus size={14} /> Generate New Notes
        </Link>
      </div>

      <div className="toolbar">
        <div className="toolbar-search">
          <Search size={14} />
          <input
            type="search"
            className="input"
            placeholder="Search saved notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={styleFilter}
          onChange={(e) => setStyleFilter(e.target.value)}
        >
          <option value="all">All Formats</option>
          <option value="concise">Concise</option>
          <option value="detailed">Detailed</option>
          <option value="bullet">Bullet-Point</option>
          <option value="minutes">Minutes</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No saved meeting notes"
          description="Generate structured notes from any transcript to build your team knowledge library."
          action={
            <Link to="/notes-generator" className="btn btn-primary btn-sm">
              <Sparkles size={14} /> Open AI Notes Generator
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-3" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map((n) => {
              const selected = activeNote?.id === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => navigate(`/notes/${n.id}`)}
                  className="card"
                  style={{
                    textAlign: 'left',
                    padding: 12,
                    borderColor: selected ? 'var(--accent-primary)' : undefined,
                    background: selected ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: 13 }}>{n.meetingTitle}</strong>
                    <span className="badge badge-neutral">{n.style}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Updated {formatRelativeTimestamp(n.updatedAt)}
                  </div>
                </button>
              );
            })}
          </div>

          {activeNote && (
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <div className="card-header wrap">
                <div>
                  <strong style={{ fontSize: 15 }}>{activeNote.meetingTitle}</strong>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Format: {activeNote.style.toUpperCase()} • Engine: {activeNote.generatedBy}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {activeNote.meetingId && (
                    <Link
                      to={`/meetings/${activeNote.meetingId}`}
                      className="btn btn-secondary btn-sm"
                    >
                      View Meeting
                    </Link>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleCopy(activeNote.markdownContent)}
                  >
                    <Copy size={13} /> Copy Markdown
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeleteId(activeNote.id)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <section>
                  <strong style={{ fontSize: 13 }}>1. Executive Summary</strong>
                  <p style={{ margin: '4px 0 0' }}>{activeNote.sections.executiveSummary}</p>
                </section>
                {[
                  ['2. Meeting Objectives', activeNote.sections.objectives],
                  ['3. Important Discussion Points', activeNote.sections.discussionPoints],
                  ['4. Key Decisions', activeNote.sections.keyDecisions],
                  ['5. Action Items', activeNote.sections.actionItemsSummary],
                  ['6. Risks & Concerns', activeNote.sections.risksAndConcerns],
                  ['7. Unresolved Questions', activeNote.sections.unresolvedQuestions],
                  ['8. Next Steps', activeNote.sections.nextSteps],
                  ['9. Follow-up Meeting Suggestions', activeNote.sections.followUpSuggestions],
                ].map(([heading, list]) => (
                  <section key={String(heading)}>
                    <strong style={{ fontSize: 13 }}>{String(heading)}</strong>
                    <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                      {(list as string[]).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Meeting Notes"
        message="Permanently remove this saved note from the Notes Library?"
        confirmLabel="Delete Notes"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteNote(deleteId);
            navigate('/notes');
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};
