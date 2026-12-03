import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileAudio,
  FileUp,
  Info,
  Mic,
  Pause,
  Play,
  Plus,
  Save,
  Sparkles,
  Square,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { dataRepository } from '../services/storage';
import {
  parsePlainTextTranscript,
  parseTranscriptFileContent,
  renameSpeakerInSegments,
  segmentsToRawText,
} from '../services/transcriptParser';
import type { TranscriptSegment } from '../types';
import { formatSecondsClock } from '../utils/date';
import { validateAudioFile, validateTranscriptFile } from '../utils/security';

const SAMPLE_SCRIPTS: Record<string, { title: string; text: string }> = {
  product: {
    title: 'Sample: Product Launch Readiness Sync',
    text:
      '[00:00:12] Elena Vance: Welcome everyone. Let us review launch readiness for MeetMind v1.\n' +
      '[00:01:04] Marcus Chen: Storage persistence and IndexedDB backup validation passed all checks.\n' +
      '[00:02:18] Amara Okafor: Risk: large audio files above 50 MB could exceed browser quota if not capped.\n' +
      '[00:03:20] Elena Vance: Decision: Enforce 50 MB audio limit and 5 MB transcript limit. David will finalize the Windows launch script by Friday.',
  },
  client: {
    title: 'Sample: Enterprise Client Discovery Call',
    text:
      '[00:00:15] Sofia Alvarez: Thank you for joining today. What are your main pain points with meeting follow-ups?\n' +
      '[00:01:22] Client Lead: Decisions get buried in chat threads and nobody tracks overdue action items.\n' +
      '[00:02:45] Hannah Kim: We will configure a dedicated Decision Register and weekly PDF summary export for your pilot.',
  },
};

export const CaptureStudioPage: React.FC = () => {
  const { db, saveTranscript, notifyToast } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialMeetingId = searchParams.get('meetingId') ?? '';
  const [meetingId, setMeetingId] = useState(initialMeetingId);
  const selectedMeeting = useMemo(
    () => db.meetings.find((m) => m.id === meetingId),
    [db.meetings, meetingId]
  );

  const [title, setTitle] = useState(
    selectedMeeting ? `${selectedMeeting.title} — Transcript` : 'Captured Meeting Transcript'
  );
  const [segments, setSegments] = useState<TranscriptSegment[]>([
    {
      id: 'seg-init-1',
      timestamp: '00:00:00',
      speaker: selectedMeeting?.organizer || 'Elena Vance',
      text: 'Meeting opened. Add notes or import a transcript file to begin.',
    },
  ]);
  const [sourceType, setSourceType] = useState<'manual' | 'recording' | 'import' | 'sample'>('manual');
  const [renameFrom, setRenameFrom] = useState('');
  const [renameTo, setRenameTo] = useState('');

  // Recording state
  const [recState, setRecState] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioRecordId, setAudioRecordId] = useState<string | undefined>(undefined);
  const [recError, setRecError] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (selectedMeeting) {
      setTitle(`${selectedMeeting.title} — Transcript`);
    }
  }, [selectedMeeting]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startTimer = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleStartRecording = async () => {
    setRecError('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof MediaRecorder === 'undefined') {
      setRecError(
        'Browser MediaRecorder API is not supported in this environment. You can still upload audio files, load sample transcripts, or type/import transcripts below.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        const recId = `aud-${Date.now()}`;
        setAudioRecordId(recId);
        await dataRepository.saveAudioRecording({
          id: recId,
          meetingId: meetingId || undefined,
          title,
          mimeType,
          durationSeconds: elapsedSec,
          blob,
          createdAt: new Date().toISOString(),
        });
        setSourceType('recording');
        stream.getTracks().forEach((t) => t.stop());
        notifyToast('Audio recording saved locally to IndexedDB', 'success');
      };

      recorder.start();
      setElapsedSec(0);
      setRecState('recording');
      startTimer();
    } catch {
      setRecError(
        'Microphone access was denied or no microphone device was found. You can upload an audio file or import a transcript instead.'
      );
    }
  };

  const handlePauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      stopTimer();
      setRecState('paused');
    }
  };

  const handleResumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      startTimer();
      setRecState('recording');
    }
  };

  const handleStopRecording = () => {
    stopTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecState('idle');
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAudioFile(file);
    if (!check.valid) {
      notifyToast(check.error || 'Invalid audio file', 'error');
      e.target.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    const recId = `aud-${Date.now()}`;
    setAudioRecordId(recId);
    await dataRepository.saveAudioRecording({
      id: recId,
      meetingId: meetingId || undefined,
      title: file.name,
      mimeType: file.type || 'audio/mpeg',
      durationSeconds: 0,
      blob: file,
      createdAt: new Date().toISOString(),
    });
    notifyToast(`Loaded audio "${file.name}" into local storage`, 'success');
    e.target.value = '';
  };

  const handleTranscriptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateTranscriptFile(file);
    if (!check.valid) {
      notifyToast(check.error || 'Invalid transcript file', 'error');
      e.target.value = '';
      return;
    }
    const text = await file.text();
    const parsed = parseTranscriptFileContent(file.name, text);
    if (parsed.length === 0) {
      notifyToast('No readable transcript segments found in file.', 'error');
      return;
    }
    setSegments(parsed);
    setSourceType('import');
    if (!title.trim() || title === 'Captured Meeting Transcript') {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    notifyToast(`Imported ${parsed.length} transcript segments from ${file.name}`, 'success');
    e.target.value = '';
  };

  const handleLoadSample = (key: string) => {
    const sample = SAMPLE_SCRIPTS[key];
    if (!sample) return;
    setTitle(sample.title);
    setSegments(parsePlainTextTranscript(sample.text));
    setSourceType('sample');
    notifyToast('Loaded sample meeting transcript', 'info');
  };

  const speakers = useMemo(
    () => Array.from(new Set(segments.map((s) => s.speaker).filter(Boolean))),
    [segments]
  );

  const handleRenameSpeaker = () => {
    if (!renameFrom || !renameTo.trim()) return;
    setSegments((prev) => renameSpeakerInSegments(prev, renameFrom, renameTo));
    setRenameTo('');
    notifyToast(`Renamed speaker "${renameFrom}"`, 'success');
  };

  const handleSaveTranscript = (isDraft: boolean, goToNotes = false) => {
    const saved = saveTranscript({
      id: '',
      meetingId: meetingId || undefined,
      title,
      sourceType,
      segments,
      rawText: segmentsToRawText(segments),
      audioRecordingId: audioRecordId,
      isDraft,
    });
    if (goToNotes) {
      navigate(`/notes-generator?transcriptId=${saved.id}${meetingId ? `&meetingId=${meetingId}` : ''}`);
    } else {
      navigate(`/transcripts/${saved.id}`);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Meeting Capture Studio</h1>
          <p className="page-subtitle">
            Record audio locally, import TXT/VTT/SRT transcripts, identify speakers, and prepare
            structured notes.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => handleSaveTranscript(true)}
          >
            <Save size={14} /> Save Draft
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleSaveTranscript(false, true)}
          >
            <Sparkles size={14} /> Save & Generate Notes
          </button>
        </div>
      </div>

      <div className="notice-banner" style={{ marginBottom: 14 }}>
        <Info size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
        <span>
          <strong>Honest Local Behavior:</strong> Audio recording saves locally to IndexedDB for
          playback, but no cloud speech-to-text API is connected. Audio is not automatically
          transcribed—please type notes manually, load a sample transcript, or import a TXT/VTT/SRT
          file.
        </span>
      </div>

      <div className="grid grid-cols-2" style={{ marginBottom: 16 }}>
        {/* Recorder & Audio Upload */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <Mic size={15} /> Audio Recorder & Playback
            </strong>
            <span className="mono badge badge-neutral">{formatSecondsClock(elapsedSec)}</span>
          </div>
          <div className="card-body">
            <div className="flex items-center gap-2 wrap" style={{ marginBottom: 12 }}>
              {recState === 'idle' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={handleStartRecording}>
                  <Mic size={14} /> Start Recording
                </button>
              )}
              {recState === 'recording' && (
                <>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handlePauseRecording}>
                    <Pause size={14} /> Pause
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={handleStopRecording}>
                    <Square size={14} /> Stop
                  </button>
                </>
              )}
              {recState === 'paused' && (
                <>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleResumeRecording}>
                    <Play size={14} /> Resume
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={handleStopRecording}>
                    <Square size={14} /> Stop
                  </button>
                </>
              )}

              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <FileAudio size={14} /> Upload Audio
                <input
                  type="file"
                  accept=".webm,.mp3,.wav,.m4a,.ogg,audio/*"
                  style={{ display: 'none' }}
                  onChange={handleAudioUpload}
                />
              </label>
            </div>

            {recError && (
              <div className="form-error" style={{ marginBottom: 10 }}>
                {recError}
              </div>
            )}

            {audioUrl ? (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                  Local Audio Playback
                </div>
                <audio controls src={audioUrl} style={{ width: '100%' }} />
              </div>
            ) : (
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                No audio recorded or uploaded yet. Max upload size: 50 MB.
              </p>
            )}
          </div>
        </div>

        {/* Transcript Import & Linking */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <FileUp size={15} /> Import & Link Meeting
            </strong>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="cap-meeting">
                  Link to Meeting
                </label>
                <select
                  id="cap-meeting"
                  className="select"
                  value={meetingId}
                  onChange={(e) => setMeetingId(e.target.value)}
                >
                  <option value="">Standalone Transcript</option>
                  {db.meetings.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.date})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="cap-title">
                  Transcript Title
                </label>
                <input
                  id="cap-title"
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 wrap">
              <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                <FileUp size={14} /> Import TXT / VTT / SRT / JSON
                <input
                  type="file"
                  accept=".txt,.vtt,.srt,.md,.json"
                  style={{ display: 'none' }}
                  onChange={handleTranscriptUpload}
                />
              </label>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleLoadSample('product')}
              >
                Load Sample (Product)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleLoadSample('client')}
              >
                Load Sample (Client)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Speaker Identification & Editable Segments */}
      <div className="card">
        <div className="card-header wrap">
          <strong className="card-title">
            Editable Transcript ({segments.length} segments)
          </strong>
          <div className="flex items-center gap-2 wrap">
            <select
              className="select"
              style={{ width: 'auto', minWidth: 140 }}
              value={renameFrom}
              onChange={(e) => setRenameFrom(e.target.value)}
              aria-label="Speaker to rename"
            >
              <option value="">Select speaker…</option>
              {speakers.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              className="input"
              style={{ width: 150 }}
              value={renameTo}
              onChange={(e) => setRenameTo(e.target.value)}
              placeholder="New speaker name"
              aria-label="New speaker name"
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRenameSpeaker}
              disabled={!renameFrom || !renameTo.trim()}
            >
              <UserCheck size={14} /> Rename Speaker
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setSegments((prev) => [
                  ...prev,
                  {
                    id: `seg-${Date.now()}`,
                    timestamp: formatSecondsClock(elapsedSec || prev.length * 30),
                    speaker: speakers[0] || 'Elena Vance',
                    text: '',
                  },
                ])
              }
            >
              <Plus size={14} /> Add Line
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
                alignItems: 'start',
              }}
            >
              <input
                className="input mono"
                value={seg.timestamp}
                onChange={(e) =>
                  setSegments((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, timestamp: e.target.value } : item))
                  )
                }
                aria-label={`Timestamp for line ${idx + 1}`}
              />
              <input
                className="input"
                value={seg.speaker}
                onChange={(e) =>
                  setSegments((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, speaker: e.target.value } : item))
                  )
                }
                aria-label={`Speaker for line ${idx + 1}`}
              />
              <input
                className="input"
                value={seg.text}
                onChange={(e) =>
                  setSegments((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item))
                  )
                }
                placeholder="Enter discussion point..."
                aria-label={`Transcript text for line ${idx + 1}`}
              />
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ color: 'var(--accent-danger)' }}
                onClick={() => setSegments((prev) => prev.filter((_, i) => i !== idx))}
                aria-label={`Delete segment ${idx + 1}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}

          {db.transcripts.length > 0 && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
              <span className="muted" style={{ fontSize: 12, marginRight: 8 }}>
                Recent saved transcripts:
              </span>
              {db.transcripts.slice(0, 4).map((tr) => (
                <Link
                  key={tr.id}
                  to={`/transcripts/${tr.id}`}
                  className="badge badge-neutral"
                  style={{ marginRight: 6 }}
                >
                  {tr.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
