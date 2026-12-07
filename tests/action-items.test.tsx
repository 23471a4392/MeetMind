import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { ActionItemsPage } from '../src/pages/ActionItemsPage';

describe('ActionItemsPage Kanban and Table workflow (MM-103)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('toggles between Table and Kanban views and opens New Action Item modal', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <ActionItemsPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Action Item Intelligence/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Kanban/i }));
    await user.click(screen.getAllByRole('button', { name: /New Action Item/i })[0]);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
