import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../context/AppContext';
import { formatRelativeTimestamp } from '../utils/date';

export const NotificationsPage: React.FC = () => {
  const {
    db,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const items = useMemo(
    () =>
      db.notifications.filter((n) => (filter === 'unread' ? !n.read : true)),
    [db.notifications, filter]
  );

  const unreadCount = db.notifications.filter((n) => !n.read).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications & Activity</h1>
          <p className="page-subtitle">
            Real application events generated from scheduled meetings, assigned tasks, completions,
            and saved notes.
          </p>
        </div>
        <div className="page-actions">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({db.notifications.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={unreadCount === 0}
            onClick={markAllNotificationsRead}
          >
            <CheckCheck size={14} /> Mark All Read
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={db.notifications.length === 0}
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 size={14} /> Clear All
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'All caught up' : 'No notifications'}
          description={
            filter === 'unread'
              ? 'You have no unread notifications.'
              : 'Events appear here automatically when you create meetings, complete tasks, or save notes.'
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                padding: '12px 14px',
                borderLeft: `3px solid ${n.read ? 'var(--border-subtle)' : 'var(--accent-primary)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <strong>{n.title}</strong>
                  {!n.read && <span className="badge badge-primary">Unread</span>}
                  <span className="muted" style={{ fontSize: 11 }}>
                    {formatRelativeTimestamp(n.createdAt)}
                  </span>
                </div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {n.message}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {n.relatedPath && (
                  <Link
                    to={n.relatedPath}
                    className="btn btn-secondary btn-sm"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Open
                  </Link>
                )}
                {!n.read && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    title="Mark as read"
                    onClick={() => markNotificationRead(n.id)}
                    aria-label="Mark notification as read"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ color: 'var(--accent-danger)' }}
                  title="Delete notification"
                  onClick={() => deleteNotification(n.id)}
                  aria-label="Delete notification"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear All Notifications"
        message="Remove all notifications from the notification center?"
        confirmLabel="Clear All"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearAllNotifications();
          setConfirmClear(false);
        }}
      />
    </div>
  );
};
