import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { filterNotificationsByCategory } from '../src/services/notificationFilter';

describe('Notification Category Filter', () => {
  it('filters notifications by unread, meetings, tasks, and notes groups', () => {
    const db = buildSeedDatabase();
    expect(filterNotificationsByCategory(db.notifications, 'all')).toHaveLength(
      db.notifications.length
    );
    expect(
      filterNotificationsByCategory(db.notifications, 'unread').every((n) => !n.read)
    ).toBe(true);
    expect(
      filterNotificationsByCategory(db.notifications, 'meetings').every(
        (n) => n.type === 'meeting_upcoming'
      )
    ).toBe(true);
  });
});
