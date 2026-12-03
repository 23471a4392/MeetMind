import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Moon, Plus, Search, Sparkles, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runGlobalSearch } from '../services/searchEngine';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteEntry {
  id: string;
  label: string;
  subtitle: string;
  badge: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const { db, preferences, toggleTheme } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const quickActions: PaletteEntry[] = [
      {
        id: 'act-new-meeting',
        label: 'Create New Meeting',
        subtitle: 'Schedule a meeting with agenda & conflict check',
        badge: 'Action',
        action: () => navigate('/meetings/new'),
      },
      {
        id: 'act-notes-gen',
        label: 'Open AI Notes Generator',
        subtitle: 'Generate 9-section structured notes locally',
        badge: 'Action',
        action: () => navigate('/notes-generator'),
      },
      {
        id: 'act-toggle-theme',
        label: `Switch to ${preferences.theme === 'light' ? 'Dark' : 'Light'} Theme`,
        subtitle: 'Toggle Warm Ivory / Deep Charcoal workspace palette',
        badge: 'Theme',
        action: () => toggleTheme(),
      },
      {
        id: 'act-full-search',
        label: 'Open Full Search Intelligence',
        subtitle: 'Filter by category, suggestions, and history',
        badge: 'Page',
        action: () => navigate('/search'),
      },
    ];

    if (!q) {
      return quickActions;
    }

    const filteredActions = quickActions.filter((a) =>
      `${a.label} ${a.subtitle}`.toLowerCase().includes(q)
    );
    const hits = runGlobalSearch(db, query, 'all')
      .slice(0, 8)
      .map((hit) => ({
        id: hit.id,
        label: hit.title,
        subtitle: hit.subtitle,
        badge: hit.category,
        action: () => navigate(hit.path),
      }));
    return [...filteredActions, ...hits];
  }, [db, navigate, preferences.theme, query, toggleTheme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const executeEntry = (entry: PaletteEntry | undefined) => {
    if (!entry) return;
    entry.action();
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (entries.length > 0 ? (prev + 1) % entries.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        entries.length > 0 ? (prev - 1 + entries.length) % entries.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeEntry(entries[activeIndex]);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="modal-panel" style={{ maxWidth: 560 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input"
            style={{ border: 'none', padding: '4px 0', background: 'transparent' }}
            placeholder="Search meetings, tasks, decisions, or run quick actions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Command palette search"
            autoFocus
          />
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close command palette"
          >
            <X size={15} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: 8, maxHeight: 360 }}>
          {entries.length === 0 ? (
            <div className="muted" style={{ padding: 20, textAlign: 'center', fontSize: 13 }}>
              No matching commands or records for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {entries.map((entry, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => executeEntry(entry)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${
                        isSelected ? 'var(--accent-primary)' : 'transparent'
                      }`,
                      background: isSelected ? 'var(--accent-primary-soft)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div className="flex items-center gap-2" style={{ minWidth: 0 }}>
                      {entry.id === 'act-new-meeting' ? (
                        <Plus size={14} />
                      ) : entry.id === 'act-notes-gen' ? (
                        <Sparkles size={14} />
                      ) : entry.id === 'act-toggle-theme' ? (
                        preferences.theme === 'light' ? (
                          <Moon size={14} />
                        ) : (
                          <Sun size={14} />
                        )
                      ) : (
                        <ArrowRight size={14} />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }} className="truncate">
                          {entry.label}
                        </div>
                        <div className="muted truncate" style={{ fontSize: 11 }}>
                          {entry.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-neutral">{entry.badge}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
