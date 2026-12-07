import React, { useEffect, useMemo, useState } from 'react';
import { FileDown, FileText, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildReportPayload,
  createReportBlob,
  serializeCsv,
  triggerBrowserDownload,
  type ExportFormat,
  type ReportKind,
} from '../services/exportEngine';

const REPORT_TYPES: Array<{ id: ReportKind; label: string; desc: string }> = [
  { id: 'meeting_minutes', label: 'Meeting Minutes', desc: 'Complete formal minutes with decisions, tasks, and risks.' },
  { id: 'meeting_summary', label: 'Meeting Summary', desc: 'Concise executive briefing for a specific meeting.' },
  { id: 'action_items', label: 'Action Item Report', desc: 'All tasks with effective overdue status, priority, and owners.' },
  { id: 'decisions', label: 'Decision Report', desc: 'Full decision register with impact, status, and linked meeting.' },
  { id: 'weekly_report', label: 'Weekly Meeting Report', desc: 'This week’s meeting schedule and task deadlines.' },
  { id: 'productivity_report', label: 'Productivity Report', desc: 'KPI summary, completion metrics, and participant activity.' },
];

export const ReportsPage: React.FC = () => {
  const { db, notifyToast } = useApp();

  const recommendedMeetingId = useMemo(() => {
    const sorted = [...db.meetings].sort((a, b) => b.date.localeCompare(a.date));
    return (
      sorted.find((m) => m.status === 'Completed' && Boolean(m.notesId))?.id ??
      sorted.find((m) => Boolean(m.notesId))?.id ??
      sorted[0]?.id ??
      ''
    );
  }, [db.meetings]);

  const [reportKind, setReportKind] = useState<ReportKind>('meeting_minutes');
  const [selectedMeetingId, setSelectedMeetingId] = useState(recommendedMeetingId);
  const [previewFormat, setPreviewFormat] = useState<'txt' | 'csv' | 'json'>('txt');

  useEffect(() => {
    if (!selectedMeetingId || !db.meetings.some((m) => m.id === selectedMeetingId)) {
      if (recommendedMeetingId) setSelectedMeetingId(recommendedMeetingId);
    }
  }, [db.meetings, recommendedMeetingId, selectedMeetingId]);

  const linkedCounts = useMemo(
    () => ({
      tasks: db.tasks.filter((t) => t.meetingId === selectedMeetingId).length,
      decisions: db.decisions.filter((d) => d.meetingId === selectedMeetingId).length,
    }),
    [db.decisions, db.tasks, selectedMeetingId]
  );

  const payload = useMemo(
    () => buildReportPayload(reportKind, db, selectedMeetingId),
    [reportKind, db, selectedMeetingId]
  );

  const previewString = useMemo(() => {
    if (previewFormat === 'json') return JSON.stringify(payload.jsonObject, null, 2);
    if (previewFormat === 'csv') return serializeCsv(payload.csvHeaders, payload.csvRows);
    return payload.textLines.join('\n');
  }, [payload, previewFormat]);

  const handleDownload = (format: ExportFormat) => {
    const { blob, filename } = createReportBlob(payload, format);
    triggerBrowserDownload(blob, filename);
    notifyToast(`Downloaded ${filename}`, 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Export Center</h1>
          <p className="page-subtitle">
            Preview live reports built from your stored records and download in PDF, CSV, TXT, or
            JSON.
          </p>
        </div>
        <div className="page-actions no-print">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={14} /> Print Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3" style={{ alignItems: 'start' }}>
        {/* Left: Report Selector & Download Actions */}
        <div className="card">
          <div className="card-header">
            <strong className="card-title">Report Configuration</strong>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
              {REPORT_TYPES.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => setReportKind(rt.id)}
                  style={{
                    textAlign: 'left',
                    padding: '9px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${
                      reportKind === rt.id ? 'var(--accent-primary)' : 'var(--border-subtle)'
                    }`,
                    background:
                      reportKind === rt.id ? 'var(--accent-primary-soft)' : 'var(--bg-app)',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: 13 }}>{rt.label}</strong>
                  <span className="muted" style={{ fontSize: 11 }}>
                    {rt.desc}
                  </span>
                </button>
              ))}
            </div>

            {(reportKind === 'meeting_minutes' || reportKind === 'meeting_summary') && (
              <div className="form-group">
                <label className="form-label" htmlFor="rep-meeting">
                  Select Meeting
                </label>
                <select
                  id="rep-meeting"
                  className="select"
                  value={selectedMeetingId}
                  onChange={(e) => setSelectedMeetingId(e.target.value)}
                >
                  {db.meetings.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.date})
                    </option>
                  ))}
                </select>
                <div className="muted" data-testid="report-linked-counts" style={{ fontSize: 11, marginTop: 6 }}>
                  Linked records: {linkedCounts.tasks} action items • {linkedCounts.decisions} decisions
                </div>
              </div>
            )}

            <strong style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
              Download Report
            </strong>
            <div className="grid grid-cols-2" style={{ gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => handleDownload('pdf')}
              >
                <FileDown size={14} /> Download PDF
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleDownload('csv')}
              >
                <FileDown size={14} /> Download CSV
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleDownload('txt')}
              >
                <FileDown size={14} /> Download TXT
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleDownload('json')}
              >
                <FileDown size={14} /> Download JSON
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Report Preview */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header wrap">
            <strong className="card-title">
              <FileText size={15} /> Preview: {payload.title}
            </strong>
            <div className="tabs" role="tablist" aria-label="Preview format">
              {(['txt', 'csv', 'json'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  className={`tab-btn ${previewFormat === fmt ? 'active' : ''}`}
                  onClick={() => setPreviewFormat(fmt)}
                >
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <pre
              className="mono"
              style={{
                margin: 0,
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
                fontSize: 12,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                maxHeight: 520,
                overflowY: 'auto',
              }}
            >
              {previewString}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
