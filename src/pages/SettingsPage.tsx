import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Download, HardDrive, RotateCcw, ShieldAlert, Trash2, Upload } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { triggerBrowserDownload } from '../services/exportEngine';
import { dataRepository, type StorageDiagnostics } from '../services/storage';
import type { UserPreferences } from '../types';
import { toLocalDateKey } from '../utils/date';
import { MAX_BACKUP_FILE_BYTES } from '../utils/security';

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const SettingsPage: React.FC = () => {
  const {
    db,
    preferences,
    updatePreferences,
    importWorkspaceData,
    resetDemoData,
    notifyToast,
  } = useApp();

  const [resetOpen, setResetOpen] = useState(false);
  const [pruneOpen, setPruneOpen] = useState(false);
  const [diagnostics, setDiagnostics] = useState<StorageDiagnostics | null>(null);

  const refreshDiagnostics = useCallback(async () => {
    const stats = await dataRepository.getStorageDiagnostics();
    setDiagnostics(stats);
  }, []);

  useEffect(() => {
    void refreshDiagnostics();
  }, [refreshDiagnostics, db.transcripts.length]);

  const handleExportBackup = () => {
    const payload = JSON.stringify(db, null, 2);
    triggerBrowserDownload(
      new Blob([payload], { type: 'application/json' }),
      `meetmind_backup_${toLocalDateKey()}.json`
    );
    notifyToast('Exported complete workspace JSON backup', 'success');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json')) {
      notifyToast('Backup file must be a .json file.', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_BACKUP_FILE_BYTES) {
      notifyToast('Backup file exceeds 10 MB limit.', 'error');
      e.target.value = '';
      return;
    }
    const text = await file.text();
    const res = importWorkspaceData(text);
    if (!res.ok) {
      notifyToast(res.error || 'Import failed', 'error');
    }
    e.target.value = '';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings & Personalization</h1>
          <p className="page-subtitle">
            Customize themes, date/time formatting, notification preferences, and manage local
            workspace backups.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2" style={{ alignItems: 'start' }}>
        {/* Appearance & Formatting */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">Appearance & Formatting</strong>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label" htmlFor="set-theme">
                Theme Mode
              </label>
              <select
                id="set-theme"
                className="select"
                value={preferences.theme}
                onChange={(e) =>
                  updatePreferences({ theme: e.target.value as UserPreferences['theme'] })
                }
              >
                <option value="light">Light — Warm Ivory & Burnt Orange</option>
                <option value="dark">Dark — Deep Charcoal & Muted Gold</option>
              </select>
            </div>

            <div className="grid grid-cols-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="set-datefmt">
                  Date Format
                </label>
                <select
                  id="set-datefmt"
                  className="select"
                  value={preferences.dateFormat}
                  onChange={(e) =>
                    updatePreferences({
                      dateFormat: e.target.value as UserPreferences['dateFormat'],
                    })
                  }
                >
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="set-timefmt">
                  Time Format
                </label>
                <select
                  id="set-timefmt"
                  className="select"
                  value={preferences.timeFormat}
                  onChange={(e) =>
                    updatePreferences({
                      timeFormat: e.target.value as UserPreferences['timeFormat'],
                    })
                  }
                >
                  <option value="12h">12-hour (AM/PM)</option>
                  <option value="24h">24-hour</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="set-duration">
                Default Meeting Duration
              </label>
              <select
                id="set-duration"
                className="select"
                value={preferences.defaultMeetingDuration}
                onChange={(e) =>
                  updatePreferences({
                    defaultMeetingDuration: Number(
                      e.target.value
                    ) as UserPreferences['defaultMeetingDuration'],
                  })
                }
              >
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">Notification Preferences</strong>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(
              [
                ['upcomingMeetings', 'Notify when new meetings are scheduled'],
                ['taskAssignments', 'Notify when action items are assigned'],
                ['overdueAlerts', 'Show approaching deadline & overdue alerts'],
                ['notesUpdates', 'Notify when structured notes are saved'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={preferences.notifications[key]}
                  onChange={(e) =>
                    updatePreferences({
                      notifications: {
                        ...preferences.notifications,
                        [key]: e.target.checked,
                      },
                    })
                  }
                />
                <span>{label}</span>
              </label>
            ))}

            <div style={{ marginTop: 6, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  if (typeof Notification === 'undefined') {
                    notifyToast('Browser Notifications API is unavailable in this environment.', 'info');
                    return;
                  }
                  const perm = await Notification.requestPermission();
                  notifyToast(`Browser notification permission: ${perm}`, perm === 'granted' ? 'success' : 'info');
                }}
              >
                <Bell size={14} /> Enable Browser Desktop Alerts
              </button>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header">
            <strong className="card-title">Local Data Management & Backup</strong>
            <span className="badge badge-neutral">
              {db.meetings.length} meetings • {db.tasks.length} tasks • {db.decisions.length} decisions
            </span>
          </div>
          <div className="card-body">
            <div className="notice-banner" style={{ marginBottom: 14 }}>
              <ShieldAlert size={16} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
              <span>
                MeetMind stores all workspace records locally in browser IndexedDB and LocalStorage.
                Browser storage is not encrypted at rest; avoid storing sensitive regulated
                recordings on shared machines and export periodic backups.
              </span>
            </div>

            <div className="flex items-center gap-2 wrap">
              <button type="button" className="btn btn-primary btn-sm" onClick={handleExportBackup}>
                <Download size={14} /> Export JSON Backup
              </button>

              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Import JSON Backup
                <input
                  type="file"
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={handleImportBackup}
                />
              </label>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPruneOpen(true)}
              >
                <Trash2 size={14} /> Prune Orphaned Audio
              </button>

              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setResetOpen(true)}
              >
                <RotateCcw size={14} /> Reset to Demo Data
              </button>
            </div>

            {diagnostics && (
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-app)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  fontSize: 12,
                }}
              >
                <span className="flex items-center gap-2">
                  <HardDrive size={14} />
                  <strong>Browser Storage Diagnostics:</strong>{' '}
                  {diagnostics.quotaSupported
                    ? `${formatBytes(diagnostics.usageBytes)} used of ${formatBytes(diagnostics.quotaBytes)}`
                    : `${formatBytes(diagnostics.audioBytes)} audio stored`}
                </span>
                <span className="muted">
                  Recorded audio blobs: {diagnostics.audioCount} ({formatBytes(diagnostics.audioBytes)})
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={pruneOpen}
        title="Prune Orphaned Audio Recordings"
        message="Delete locally stored audio recordings that are no longer linked to any saved transcript?"
        confirmLabel="Prune Audio"
        onCancel={() => setPruneOpen(false)}
        onConfirm={async () => {
          const referenced = db.transcripts
            .map((t) => t.audioRecordingId)
            .filter((id): id is string => Boolean(id));
          const removed = await dataRepository.pruneOrphanedAudioRecordings(referenced);
          await refreshDiagnostics();
          setPruneOpen(false);
          notifyToast(
            removed > 0
              ? `Removed ${removed} orphaned audio recording(s)`
              : 'No orphaned audio recordings found',
            'info'
          );
        }}
      />

      <ConfirmDialog
        open={resetOpen}
        title="Reset Workspace to Demo Data"
        message="This will replace all current meetings, transcripts, notes, tasks, and decisions with the original 16 demo meetings and 32 demo tasks. Continue?"
        confirmLabel="Reset Demo Data"
        onCancel={() => setResetOpen(false)}
        onConfirm={async () => {
          await resetDemoData();
          setResetOpen(false);
        }}
      />
    </div>
  );
};
