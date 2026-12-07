import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShell } from '../src/components/AppShell';
import { AppProvider } from '../src/context/AppContext';

describe('AppShell accessibility landmarks (MM-87)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders a skip-to-main-content link targeting #main-content', () => {
    render(
      <AppProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<div>Overview Panel</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AppProvider>
    );

    const skip = screen.getByRole('link', { name: /Skip to main content/i });
    expect(skip).toHaveAttribute('href', '#main-content');
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
  });
});
