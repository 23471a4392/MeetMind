import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { CalendarPage } from '../src/pages/CalendarPage';

describe('Calendar keyboard period navigation (MM-90)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('supports ArrowLeft and ArrowRight navigation shortcuts', async () => {
    render(
      <AppProvider>
        <MemoryRouter>
          <CalendarPage />
        </MemoryRouter>
      </AppProvider>
    );

    const prevBtn = await screen.findByRole('button', { name: /Previous period/i });
    expect(prevBtn).toHaveAttribute('aria-keyshortcuts', 'ArrowLeft');

    const dayHeadingBefore = screen.getByRole('heading', { level: 1 });
    expect(dayHeadingBefore).toHaveTextContent(/Calendar/i);

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: /Next period/i })).toHaveAttribute(
      'aria-keyshortcuts',
      'ArrowRight'
    );
  });
});
