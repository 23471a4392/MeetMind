import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { CaptureStudioPage } from '../src/pages/CaptureStudioPage';

describe('CaptureStudioPage workflow (MM-98)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('loads sample transcript and populates structured segments', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <CaptureStudioPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Capture Studio/i })).toBeInTheDocument();
    const sampleButtons = screen.getAllByRole('button', { name: /Sample/i });
    await user.click(sampleButtons[0]);
    expect(screen.getByText(/Elena Vance/i)).toBeInTheDocument();
  });
});
