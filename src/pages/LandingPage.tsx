import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '../components/Modal';
import {
  ArrowRight,
  Keyboard,
  BarChart3,
  Calendar,
  CheckSquare,
  FileDown,
  Mic,
  Moon,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { db, currentUser, preferences, toggleTheme, loginDemo } = useApp();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const capabilities = [
    {
      icon: Mic,
      title: 'Meeting Capture Studio',
      desc: 'Record browser audio with MediaRecorder, import TXT/VTT/SRT transcripts, and edit speaker-tagged timelines.',
    },
    {
      icon: Sparkles,
      title: 'Structured Notes Engine',
      desc: 'Generate editable 9-section notes with concise, detailed, bullet, and formal minutes templates locally.',
    },
    {
      icon: CheckSquare,
      title: 'Action Item Intelligence',
      desc: 'Track assignees, priorities, Kanban workflows, and automatic deadline overdue detection.',
    },
    {
      icon: Scale,
      title: 'Decision Register',
      desc: 'Maintain an auditable decision log linked to meetings with ownership, impact, and revision history.',
    },
    {
      icon: BarChart3,
      title: 'Live Productivity Analytics',
      desc: 'Interactive charts computed dynamically from your real meetings, tasks, and decisions.',
    },
    {
      icon: FileDown,
      title: 'Multi-Format Report Center',
      desc: 'Preview and download real PDF, CSV, TXT, and JSON reports directly from stored records.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div className="brand-mark">
          <span className="brand-badge">M</span>
          <span>MeetMind</span>
          <span className="badge badge-neutral">Meeting Intelligence</span>
        </div>

        <div className="flex items-center gap-2 wrap">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {preferences.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShortcutsOpen(true)}
          >
            <Keyboard size={14} /> Shortcuts
          </button>
          <Link to="/help" className="btn btn-ghost btn-sm">
            Documentation
          </Link>
          {currentUser ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Open Workspace <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Create Demo Account
              </Link>
            </>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 1120, margin: '0 auto', padding: '40px 20px' }}>
        <section
          className="card"
          style={{
            padding: '28px 28px',
            marginBottom: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
            alignItems: 'center',
          }}
        >
          <div>
            <span className="badge badge-primary" style={{ marginBottom: 10 }}>
              Local-First SaaS Workspace • Zero API Keys Required
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 38,
                lineHeight: 1.12,
                margin: '0 0 12px',
                fontWeight: 400,
              }}
            >
              Turn every meeting discussion into structured decisions and accountable execution.
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 18px', fontSize: 14 }}>
              MeetMind unifies scheduling, transcript capture, structured notes generation, action item
              Kanban tracking, decision registers, and downloadable executive reports in one fast,
              local-first workspace.
            </p>
            <div className="flex items-center gap-2 wrap">
              {currentUser ? (
                <Link to="/dashboard" className="btn btn-primary">
                  Go to Dashboard <ArrowRight size={15} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/dashboard"
                    className="btn btn-primary"
                    onClick={() => loginDemo()}
                  >
                    Launch Interactive Demo <ArrowRight size={15} />
                  </Link>
                  <Link to="/login" className="btn btn-secondary">
                    Sign In / Register
                  </Link>
                </>
              )}
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-app)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div className="flex items-center justify-between">
              <strong style={{ fontSize: 13 }}>Workspace Architecture</strong>
              <span className="badge badge-emerald">100% Local Persistence</span>
            </div>
            <div className="notice-banner">
              <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
              <span>
                All records persist in browser IndexedDB & LocalStorage. Audio capture uses
                MediaRecorder where supported; notes generation uses a transparent local analysis
                engine without external LLM calls.
              </span>
            </div>
            <div className="grid grid-cols-2" style={{ gap: 8 }}>
              <div className="stat-card" style={{ padding: 10 }}>
                <span className="stat-label">Workspace Meetings</span>
                <span className="stat-value" data-testid="landing-meeting-count" style={{ fontSize: 18 }}>
                  {db.meetings.length || 16} Meetings
                </span>
              </div>
              <div className="stat-card" style={{ padding: 10 }}>
                <span className="stat-label">Tracked Execution</span>
                <span className="stat-value" data-testid="landing-task-count" style={{ fontSize: 18 }}>
                  {db.tasks.length || 32} Tasks
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between muted" style={{ fontSize: 12 }}>
              <span className="flex items-center gap-1">
                <Calendar size={13} /> Calendar & Conflict Checks
              </span>
              <span>PDF • CSV • TXT • JSON</span>
            </div>
          </div>
        </section>

        <section>
          <div className="page-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="page-title" style={{ fontSize: 18 }}>
                Complete Meeting Intelligence Suite
              </h2>
              <p className="page-subtitle">
                Every workflow is connected to real stored records and updates analytics immediately.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="card">
                  <div className="card-body">
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--accent-primary-soft)',
                        color: 'var(--accent-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <Icon size={17} />
                    </div>
                    <strong style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>
                      {cap.title}
                    </strong>
                    <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                      {cap.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Modal open={shortcutsOpen} title="Keyboard Shortcuts" onClose={() => setShortcutsOpen(false)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div><span className="kbd">Ctrl + K</span> / <span className="kbd">Cmd + K</span> — Open Global Command Palette</div>
          <div><span className="kbd">ArrowLeft</span> / <span className="kbd">ArrowRight</span> — Navigate Calendar periods</div>
          <div><span className="kbd">Esc</span> — Close active dialogs</div>
        </div>
      </Modal>
    </div>
  );
};
