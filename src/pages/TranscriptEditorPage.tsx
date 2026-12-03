import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Plus, Save, Sparkles, Trash2, UserCheck } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { triggerBrowserDownload } from '../services/exportEngine';
import { renameSpeakerInSegments, segmentsToRawText } from '../services/transcriptParser';
import type { TranscriptSegment } from '../types';
import { sanitizeFilename } from '../utils/security';

export const TranscriptEditorPage: React.FC = () => {
  const { id } = useParams();
  const { db, saveTranscript, deleteTranscript, notifyToast } = useApp();
  const navigate = useNavigate();

  const target = useMemo(
    () => (id ? db.transcripts.find((t) => t.id === id) : db.transcripts[0]),
    [db.transcripts, id]
  );

  const [title, setTitle] = useState(target?.title ?? '');
  const [meetingId, setMeetingId] = useState(target?.meetingId ?? '');
  const [segments, setSegments] = useState<TranscriptSegment[]>(target?.segments ?? []);
  const [renameFrom, setRenameFrom] = useState('');
  const [renameTo, setRenameTo] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (target) {
      setTitle(target.title);
      setMeetingId(target.meetingId ?? '');
      setSegments(target.segments);
    }
  }, [target]);

  if (!target) {
    return (
      <div className="card">
        <div className="card-body">
          <h1 className="page-title">No Transcripts Found</h1>
          <p className="muted">Import or capture a transcript in the Capture Studio first.</p>
          <Link to="/capture" className="btn btn-primary btn-sm">
            Open Capture Studio
          </Link>
        </div>
      </div>
    );
  }

  const speakers = Array.from(new Set(segments.map((s) => s.speaker).filter(Boolean)));

  const handleSave = (isDraft = false) => {
    saveTranscript({
      id: target.id,
      meetingId: meetingId || undefined,
      title,
      sourceType: target.sourceType,
      segments,
      rawText: segmentsToRawText(segments),
      audioRecordingId: target.audioRecordingId,
      isDraft,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/capture" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={14} /> Capture Studio
          </Link>
          <h1 className="page-title">Transcript Editor</h1>
          <p className="page-subtitle">
            Edit timestamps, refine speaker attribution, and generate structured meeting notes.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const raw = segmentsToRawText(segments);
              triggerBrowserDownload(
                new Blob([raw], { type: 'text/plain;charset=utf-8' }),
                `${sanitizeFilename(title)}.txt`
              );
            }}
          >
            <Download size={14} /> Download TXT
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSave(false)}>
            <Save size={14} /> Save Transcript
          </button>
          <Link
            to={`/notes-generator?transcriptId=${target.id}${meetingId ? `&meetingId=${meetingId}` : ''}`}
            className="btn btn-primary btn-sm"
            onClick={() => handleSave(false)}
          >
            <Sparkles size={14} /> Generate Notes
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-body grid grid-cols-3" style={{ gap: 12 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="tr-select">
              Switch Transcript
            </label>
            <select
              id="tr-select"
              className="select"
              value={target.id}
              onChange={(e) => navigate(`/transcripts/${e.target.value}`)}
            >
              {db.transcripts.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.title}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="tr-title">
              Title
            </label>
            <input
              id="tr-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="tr-meeting">
              Linked Meeting
            </label>
            <select
              id="tr-meeting"
              className="select"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
            >
              <option value="">Standalone</option>
              {db.meetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header wrap">
          <strong>Segments ({segments.length})</strong>
          <div className="flex items-center gap-2 wrap">
            <select
              className="select"
              style={{ width: 'auto' }}
              value={renameFrom}
              onChange={(e) => setRenameFrom(e.target.value)}
            >
              <option value="">Rename speaker…</option>
              {speakers.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              className="input"
              style={{ width: 140 }}
              value={renameTo}
              onChange={(e) => setRenameTo(e.target.value)}
              placeholder="New name"
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (!renameFrom || !renameTo.trim()) return;
                setSegments((prev) => renameSpeakerInSegments(prev, renameFrom, renameTo));
                setRenameTo('');
                notifyToast('Speaker renamed across segments', 'success');
              }}
            >
              <UserCheck size={14} /> Apply
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setSegments((prev) => [
                  ...prev,
                  {
                    id: `seg-${Date.now()}`,
                    timestamp: '00:00:00',
                    speaker: speakers[0] || 'Speaker',
                    text: '',
                  },
                ])
              }
            >
              <Plus size={14} /> Add Segment
            </button>
          </div>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {segments.map((seg, idx) => (
            <div
              key={seg.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '96px 160px 1fr auto',
                gap: 8,
              }}
            >
              <input
                className="input mono"
                value={seg.timestamp}
                onChange={(e) =>
                  setSegments((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, timestamp: e.target.value } : s))
                  )
                }
              />
              <input
                className="input"
                value={seg.speaker}
                onChange={(e) =>
                  setSegments((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, speaker: e.target.value } : s))
                  )
                }
              />
              <input
                className="input"
                value={seg.text}
                onChange={(e) =>
                  setSegments((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, text: e.target.value } : s))
                  )
                }
              />
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ color: 'var(--accent-danger)' }}
                onClick={() => setSegments((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="Remove segment"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Transcript"
        message={`Delete transcript "${target.title}"?`}
        confirmLabel="Delete"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteTranscript(target.id);
          navigate('/capture');
        }}
      />
    </div>
  );
};
