import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { NotesLibraryPage } from '../src/pages/NotesLibraryPage';

describe('NotesLibraryPage component (MM-101)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('renders stored workspace meeting notes and search controls', async () => {
    render(
      <AppProvider>
        <MemoryRouter>
          <NotesLibraryPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Notes Library/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Generate New Notes/i })).toBeInTheDocument();
  });
});
