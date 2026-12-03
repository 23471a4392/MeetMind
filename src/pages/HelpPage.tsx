import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Keyboard, ShieldCheck } from 'lucide-react';

export const HelpPage: React.FC = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Help & Documentation</h1>
          <p className="page-subtitle">
            Architecture overview, workflow guide, keyboard shortcuts, and local storage notes.
          </p>
        </div>
        <Link to="/dashboard" className="btn btn-secondary btn-sm">
          Back to Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-2">
        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <BookOpen size={15} /> End-to-End Workflow
            </strong>
          </div>
          <div className="card-body">
            <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>
                <strong>Schedule:</strong> Create a meeting in{' '}
                <Link to="/meetings/new" style={{ color: 'var(--accent-primary)' }}>
                  Create Meeting
                </Link>{' '}
                or check conflicts in{' '}
                <Link to="/calendar" style={{ color: 'var(--accent-primary)' }}>
                  Calendar
                </Link>
                .
              </li>
              <li>
                <strong>Capture or Import:</strong> Open{' '}
                <Link to="/capture" style={{ color: 'var(--accent-primary)' }}>
                  Capture Studio
                </Link>{' '}
                to record browser audio or import TXT, VTT, SRT, or JSON transcripts.
              </li>
              <li>
                <strong>Generate Notes:</strong> Use{' '}
                <Link to="/notes-generator" style={{ color: 'var(--accent-primary)' }}>
                  AI Notes Generator
                </Link>{' '}
                to produce editable 9-section structured notes and save them to{' '}
                <Link to="/notes" style={{ color: 'var(--accent-primary)' }}>
                  Notes Library
                </Link>
                .
              </li>
              <li>
                <strong>Track Execution:</strong> Manage owners and automatic Overdue detection in{' '}
                <Link to="/action-items" style={{ color: 'var(--accent-primary)' }}>
                  Action Items
                </Link>{' '}
                and log approvals in{' '}
                <Link to="/decisions" style={{ color: 'var(--accent-primary)' }}>
                  Decision Tracker
                </Link>
                .
              </li>
              <li>
                <strong>Analyze & Export:</strong> Inspect live metrics in{' '}
                <Link to="/analytics" style={{ color: 'var(--accent-primary)' }}>
                  Analytics
                </Link>{' '}
                and download PDF, CSV, TXT, or JSON files from{' '}
                <Link to="/reports" style={{ color: 'var(--accent-primary)' }}>
                  Reports
                </Link>
                .
              </li>
            </ol>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <strong className="card-title">
              <ShieldCheck size={15} /> Local-First Transparency & Limits
            </strong>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ margin: 0 }}>
              <strong>Demo Authentication:</strong> User accounts and password resets are simulated
              locally in <code>localStorage</code> and are not intended for production identity
              verification.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Audio & Transcripts:</strong> Audio captured with <code>MediaRecorder</code> is
              stored in IndexedDB for playback. No external speech-to-text API runs in local mode.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Notes Analysis Engine:</strong> Notes generation runs a deterministic local
              parser/template engine without external LLM API keys.
            </p>
            <p style={{ margin: 0 }}>
              <strong>File Limits:</strong> Transcript imports are capped at 5 MB; audio uploads at
              50 MB; workspace JSON backups at 10 MB.
            </p>
          </div>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header">
            <strong className="card-title">
              <Keyboard size={15} /> Keyboard Shortcuts
            </strong>
          </div>
          <div className="card-body flex wrap gap-3">
            <div>
              <span className="kbd">Ctrl + K</span> / <span className="kbd">Cmd + K</span> — Open
              Global Search Intelligence
            </div>
            <div>
              <span className="kbd">Esc</span> — Close active modal or confirmation dialog
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
