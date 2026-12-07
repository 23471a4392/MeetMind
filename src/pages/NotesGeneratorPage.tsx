import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckSquare,
  Copy,
  Info,
  RefreshCw,
  Save,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useClipboard } from '../hooks/useClipboard';
import {
  formatNotesAsMarkdown,
  generateStructuredNotes,
  regenerateSingleSection,
} from '../services/notesEngine';
import type { NotesFormatStyle, StructuredNotesSections } from '../types';
import { addDays, toLocalDateKey } from '../utils/date';

const SECTION_META: Array<{
  key: keyof StructuredNotesSections;
  label: string;
  isList: boolean;
}> = [
  { key: 'executiveSummary', label: '1. Executive Summary', isList: false },
  { key: 'objectives', label: '2. Meeting Objectives', isList: true },
  { key: 'discussionPoints', label: '3. Important Discussion Points', isList: true },
  { key: 'keyDecisions', label: '4. Key Decisions', isList: true },
  { key: 'actionItemsSummary', label: '5. Action Items', isList: true },
  { key: 'risksAndConcerns', label: '6. Risks & Concerns', isList: true },
  { key: 'unresolvedQuestions', label: '7. Unresolved Questions', isList: true },
  { key: 'nextSteps', label: '8. Next Steps', isList: true },
  { key: 'followUpSuggestions', label: '9. Follow-up Meeting Suggestions', isList: true },
];

export const NotesGeneratorPage: React.FC = () => {
  const { db, saveNote, createTask, createDecision, notifyToast } = useApp();
  const { copied, copyText } = useClipboard();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const qMeetingId = searchParams.get('meetingId') ?? '';
  const qTranscriptId = searchParams.get('transcriptId') ?? '';

  const [meetingId, setMeetingId] = useState(qMeetingId);
  const [meetingTitle, setMeetingTitle] = useState('Q4 Engineering & Product Sync');
  const [participantsText, setParticipantsText] = useState('Elena Vance, Marcus Chen, Priya Nair');
  const [agendaText, setAgendaText] = useState(
    'Review milestone readiness\nConfirm task ownership\nAddress open risks'
  );
  const [instructions, setInstructions] = useState('');
  const [transcript, setTranscript] = useState(
    '[00:00:15] Elena Vance: Today we need to finalize the release checklist and confirm QA ownership.\n' +
      '[00:01:10] Marcus Chen: Decision: Local IndexedDB persistence and JSON backup validation are approved for v1.\n' +
      '[00:02:05] Priya Nair: Risk: Dark mode contrast on small badges needs a quick pass. I will update the token sheet by Friday.\n' +
      '[00:03:00] Elena Vance: Question: Should we schedule a 30-minute client dry run before Monday?'
  );
  const [style, setStyle] = useState<NotesFormatStyle>('detailed');
  const [customWordTarget, setCustomWordTarget] = useState(250);
  const [sections, setSections] = useState<StructuredNotesSections | null>(null);

  // Hydrate from query params if supplied
  useEffect(() => {
    const mtg = db.meetings.find((m) => m.id === meetingId);
    if (mtg) {
      setMeetingTitle(mtg.title);
      setParticipantsText(mtg.participants.join(', '));
      setAgendaText(mtg.agenda.join('\n'));
      const linkedTr = db.transcripts.find(
        (t) => t.id === qTranscriptId || t.id === mtg.transcriptId || t.meetingId === mtg.id
      );
      if (linkedTr) setTranscript(linkedTr.rawText);
    } else if (qTranscriptId) {
      const tr = db.transcripts.find((t) => t.id === qTranscriptId);
      if (tr) {
        setMeetingTitle(tr.title.replace(/\s*—\s*Transcript$/, ''));
        setTranscript(tr.rawText);
      }
    }
  }, [meetingId, qTranscriptId, db.meetings, db.transcripts]);

  const parsedParticipants = useMemo(
    () =>
      participantsText
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
    [participantsText]
  );

  const parsedAgenda = useMemo(
    () =>
      agendaText
        .split('\n')
        .map((a) => a.trim())
        .filter(Boolean),
    [agendaText]
  );

  const handleGenerate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!meetingTitle.trim() && !transcript.trim()) {
      notifyToast('Enter a meeting title or transcript first.', 'error');
      return;
    }
    const result = generateStructuredNotes({
      meetingTitle,
      transcript,
      participants: parsedParticipants,
      agenda: parsedAgenda,
      instructions,
      style,
      customWordTarget,
    });
    setSections(result.sections);
    notifyToast('Structured notes generated using local demo engine', 'success');
  };

  const handleRegenerateSection = (key: keyof StructuredNotesSections) => {
    if (!sections) return;
    const regenerated = regenerateSingleSection(key, {
      meetingTitle,
      transcript,
      participants: parsedParticipants,
      agenda: parsedAgenda,
      instructions,
      style,
      customWordTarget,
    });
    setSections({ ...sections, [key]: regenerated });
    notifyToast('Section regenerated', 'info');
  };

  const markdownPreview = useMemo(() => {
    if (!sections) return '';
    return formatNotesAsMarkdown(meetingTitle, sections, style, parsedParticipants);
  }, [sections, meetingTitle, style, parsedParticipants]);

  const handleCopy = async () => {
    if (!markdownPreview) return;
    const ok = await copyText(markdownPreview);
    if (ok) {
      notifyToast('Copied Markdown notes to clipboard', 'success');
    } else {
      notifyToast('Clipboard unavailable in this browser context', 'error');
    }
  };

  const handleSaveNotes = () => {
    if (!sections) return;
    const saved = saveNote({
      id: '',
      meetingId: meetingId || undefined,
      meetingTitle,
      transcriptId: qTranscriptId || undefined,
      style,
      customWordTarget: style === 'custom' ? customWordTarget : undefined,
      instructions: instructions || undefined,
      sections,
      markdownContent: markdownPreview,
      generatedBy: 'local-demo-engine',
    });
    navigate(`/notes/${saved.id}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Notes Generator</h1>
          <p className="page-subtitle">
            Generate structured 9-section meeting notes, edit any section, and save to your Notes
            Library.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/notes" className="btn btn-secondary btn-sm">
            Notes Library ({db.notes.length})
          </Link>
        </div>
      </div>

      <div className="notice-banner" style={{ marginBottom: 14 }}>
        <Info size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
        <span>
          <strong>Transparent Local Demo Analysis Engine:</strong> Notes are synthesized locally
          using deterministic keyword extraction, speaker parsing, and structured templates. No
          external LLM or API key is used.
        </span>
      </div>

      <div className="grid grid-cols-2" style={{ alignItems: 'start' }}>
        {/* Left: Input Controls */}
        <form onSubmit={handleGenerate} className="card">
          <div className="card-header">
            <strong className="card-title">Meeting Context & Transcript Input</strong>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label" htmlFor="ng-meeting">
                Load from Scheduled Meeting (optional)
              </label>
              <select
                id="ng-meeting"
                className="select"
                value={meetingId}
                onChange={(e) => setMeetingId(e.target.value)}
              >
                <option value="">Custom / Standalone Meeting</option>
                {db.meetings.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.date})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ng-title">
                Meeting Title *
              </label>
              <input
                id="ng-title"
                className="input"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="ng-style">
                  Output Format
                </label>
                <select
                  id="ng-style"
                  className="select"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as NotesFormatStyle)}
                >
                  <option value="concise">Concise Summary</option>
                  <option value="detailed">Detailed Summary</option>
                  <option value="bullet">Bullet-Point Notes</option>
                  <option value="minutes">Professional Minutes of Meeting</option>
                  <option value="custom">Custom Summary Length</option>
                </select>
              </div>

              {style === 'custom' ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="ng-words">
                    Target Summary Words ({customWordTarget})
                  </label>
                  <input
                    id="ng-words"
                    type="number"
                    min={60}
                    max={800}
                    step={20}
                    className="input"
                    value={customWordTarget}
                    onChange={(e) => setCustomWordTarget(Number(e.target.value) || 200)}
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label" htmlFor="ng-participants">
                    Participants (comma-separated)
                  </label>
                  <input
                    id="ng-participants"
                    className="input"
                    value={participantsText}
                    onChange={(e) => setParticipantsText(e.target.value)}
                  />
                </div>
              )}
            </div>

            {style === 'custom' && (
              <div className="form-group">
                <label className="form-label" htmlFor="ng-participants-c">
                  Participants (comma-separated)
                </label>
                <input
                  id="ng-participants-c"
                  className="input"
                  value={participantsText}
                  onChange={(e) => setParticipantsText(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="ng-agenda">
                Agenda (one item per line)
              </label>
              <textarea
                id="ng-agenda"
                className="textarea"
                style={{ minHeight: 68 }}
                value={agendaText}
                onChange={(e) => setAgendaText(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ng-instructions">
                Additional Instructions
              </label>
              <input
                id="ng-instructions"
                className="input"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Emphasize security risks and deadlines"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ng-transcript">
                Meeting Transcript *
              </label>
              <textarea
                id="ng-transcript"
                className="textarea"
                style={{ minHeight: 170 }}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Paste transcript lines ([00:01:20] Speaker: Text)..."
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Sparkles size={15} /> Generate Structured Notes (Local Demo)
            </button>
          </div>
        </form>

        {/* Right: Editable 9-Section Structured Output */}
        <div className="card">
          <div className="card-header wrap">
            <strong className="card-title">Structured Notes Output</strong>
            {sections && (
              <div className="flex items-center gap-2 wrap">
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
                  {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveNotes}>
                  <Save size={13} /> Save Notes
                </button>
              </div>
            )}
          </div>

          <div className="card-body">
            {!sections ? (
              <div className="muted" style={{ padding: '24px 0', textAlign: 'center' }}>
                Configure the meeting inputs on the left and click{' '}
                <strong>Generate Structured Notes</strong> to produce all 9 structured sections.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {SECTION_META.map((sec) => {
                  const value = sections[sec.key];
                  return (
                    <div
                      key={sec.key}
                      style={{
                        padding: 10,
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-app)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2" style={{ marginBottom: 6 }}>
                        <strong style={{ fontSize: 13 }}>{sec.label}</strong>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleRegenerateSection(sec.key)}
                        >
                          <RefreshCw size={12} /> Regenerate
                        </button>
                      </div>

                      {sec.isList ? (
                        <textarea
                          className="textarea"
                          style={{ minHeight: 74 }}
                          value={(value as string[]).join('\n')}
                          onChange={(e) =>
                            setSections({
                              ...sections,
                              [sec.key]: e.target.value.split('\n'),
                            })
                          }
                          aria-label={sec.label}
                        />
                      ) : (
                        <textarea
                          className="textarea"
                          style={{ minHeight: 82 }}
                          value={value as string}
                          onChange={(e) =>
                            setSections({
                              ...sections,
                              [sec.key]: e.target.value,
                            })
                          }
                          aria-label={sec.label}
                        />
                      )}
                    </div>
                  );
                })}

                {/* Direct extraction actions */}
                <div className="flex items-center gap-2 wrap">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const firstAction = sections.actionItemsSummary[0];
                      if (!firstAction) return;
                      createTask({
                        title: firstAction.slice(0, 120),
                        description: `Extracted from notes for "${meetingTitle}".`,
                        assignee: parsedParticipants[0] || 'Elena Vance',
                        priority: 'High',
                        deadline: addDays(toLocalDateKey(), 3),
                        status: 'Not Started',
                        meetingId: meetingId || undefined,
                      });
                    }}
                  >
                    <CheckSquare size={13} /> Save First Action Item to Tasks
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const firstDec = sections.keyDecisions[0];
                      if (!firstDec) return;
                      createDecision({
                        title: firstDec.slice(0, 120),
                        description: `Captured from "${meetingTitle}" structured notes.`,
                        meetingId: meetingId || undefined,
                        owner: parsedParticipants[0] || 'Elena Vance',
                        decisionDate: toLocalDateKey(),
                        impact: 'Medium',
                        status: 'Approved',
                      });
                    }}
                  >
                    <Scale size={13} /> Log Key Decision
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
