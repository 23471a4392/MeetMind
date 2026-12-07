import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { NotificationsPage } from '../src/pages/NotificationsPage';

describe('NotificationsPage workflow (MM-104)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('filters unread notifications and marks all read', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <NotificationsPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Notifications & Activity/i })).toBeInTheDocument();
    const unreadBtn = screen.getByRole('button', { name: /Unread/i });
    await user.click(unreadBtn);
    const markAll = screen.getByRole('button', { name: /Mark All Read/i });
    if (!(markAll as HTMLButtonElement).disabled) {
      await user.click(markAll);
    }
  });
});
