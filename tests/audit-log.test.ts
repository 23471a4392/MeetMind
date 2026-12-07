import { beforeEach, describe, expect, it } from 'vitest';
import { clearAuditEvents, listAuditEvents, recordAuditEvent } from '../src/services/auditLog';

describe('Local Security Audit Log', () => {
  beforeEach(() => {
    clearAuditEvents();
  });

  it('records, lists, and clears security audit entries', () => {
    recordAuditEvent('backup_export', 'Elena Vance', 'Exported JSON backup');
    recordAuditEvent('auth_login', 'Elena Vance', 'Signed into demo session');

    const events = listAuditEvents();
    expect(events).toHaveLength(2);
    expect(events[0].action).toBe('auth_login');

    clearAuditEvents();
    expect(listAuditEvents()).toHaveLength(0);
  });
});
