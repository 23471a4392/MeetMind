import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Search, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { HighlightText } from '../components/HighlightText';
import { useApp } from '../context/AppContext';
import {
  getSearchSuggestions,
  runGlobalSearch,
  type SearchResultCategory,
} from '../services/searchEngine';

const CATEGORIES: Array<{ id: SearchResultCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'meeting', label: 'Meetings' },
  { id: 'transcript', label: 'Transcripts' },
  { id: 'note', label: 'Notes' },
  { id: 'decision', label: 'Decisions' },
  { id: 'task', label: 'Action Items' },
  { id: 'participant', label: 'Participants' },
];

export const SearchPage: React.FC = () => {
  const { db, recordSearchQuery, clearSearchHistory } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchResultCategory>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [participant, setParticipant] = useState('');

  const hits = useMemo(
    () =>
      runGlobalSearch(db, query, category, {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        participant: participant || undefined,
      }),
    [db, query, category, dateFrom, dateTo, participant]
  );
  const suggestions = useMemo(() => getSearchSuggestions(db), [db]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) recordSearchQuery(query);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Search Intelligence</h1>
          <p className="page-subtitle">
            Search across meeting titles, descriptions, transcripts, notes, decisions, action
            items, and participants.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 14 }}>
        <div className="card-body">
          <div className="flex gap-2 wrap" style={{ marginBottom: 10 }}>
            <div className="toolbar-search" style={{ flex: 1 }}>
              <Search size={15} />
              <input
                type="search"
                className="input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type any keyword (e.g. security, roadmap, Northstar, CSV)..."
                aria-label="Global search input"
                autoFocus
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 wrap" style={{ marginBottom: 10 }}>
            <div className="tabs" role="tablist" aria-label="Search category filter">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`tab-btn ${category === c.id ? 'active' : ''}`}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            {query.trim() && (
              <span className="muted" role="status" aria-live="polite" style={{ fontSize: 12 }}>
                {hits.length} matching results
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 wrap">
            <select
              className="select"
              style={{ width: 'auto', minWidth: 160 }}
              value={participant}
              onChange={(e) => setParticipant(e.target.value)}
              aria-label="Filter search by participant"
            >
              <option value="">Any Participant / Owner</option>
              {db.participants.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Filter from date"
            />
            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Filter to date"
            />
            {(participant || dateFrom || dateTo) && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setParticipant('');
                  setDateFrom('');
                  setDateTo('');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Suggestions & History */}
      {!query.trim() && (
        <div className="grid grid-cols-2" style={{ marginBottom: 16 }}>
          <div className="card">
            <div className="card-header">
              <strong className="card-title">Suggested Topics</strong>
            </div>
            <div className="card-body flex wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setQuery(s);
                    recordSearchQuery(s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <strong className="card-title">
                <Clock size={14} /> Recent Search History
              </strong>
              {db.searchHistory.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={clearSearchHistory}
                >
                  <Trash2 size={13} /> Clear
                </button>
              )}
            </div>
            <div className="card-body flex wrap gap-2">
              {db.searchHistory.length === 0 ? (
                <span className="muted">No recent searches recorded.</span>
              ) : (
                db.searchHistory.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuery(h)}
                  >
                    {h}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {query.trim() && hits.length === 0 ? (
        <EmptyState
          icon={Search}
          title={`No matches for "${query}"`}
          description="Try a broader keyword, switch category to All, or check your spelling."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {hits.map((hit) => (
            <Link
              key={hit.id}
              to={hit.path}
              className="card"
              style={{ display: 'block', padding: 12 }}
              onClick={() => recordSearchQuery(query)}
            >
              <div className="flex items-center justify-between gap-2" style={{ marginBottom: 4 }}>
                <strong style={{ fontSize: 14 }}>
                  <HighlightText text={hit.title} query={query} />
                </strong>
                <span className="badge badge-primary">{hit.category}</span>
              </div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                <HighlightText text={hit.subtitle} query={query} />
              </div>
              <div style={{ fontSize: 13 }}>
                <HighlightText text={hit.snippet} query={query} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
