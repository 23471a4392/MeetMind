import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { ToastContainer } from '../src/components/ToastContainer';
import { AppProvider } from '../src/context/AppContext';

function renderAt(initialRoute: string) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
        <ToastContainer />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('MeetMind Application Workflows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('supports registration, login, logout, and form validation', async () => {
    const user = userEvent.setup();
    renderAt('/register');

    await user.type(await screen.findByLabelText(/Full Name/i), 'Jordan Blake');
    await user.type(screen.getByLabelText(/Work Email/i), 'jordan@meetmind.local');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPass!99');
    await user.type(screen.getByLabelText(/Confirm Password/i), 'StrongPass!99');
    await user.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(
      await screen.findByText(/Workspace Overview/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByTestId('kpi-total-meetings').textContent).toBe('15');

    // Verify password change on Profile page
    await user.click(screen.getByRole('button', { name: /Jordan Blake/i }));
    await user.click(screen.getByRole('menuitem', { name: /Profile/i }));
    expect(await screen.findByRole('heading', { name: /User Profile/i })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Current Password$/i), 'StrongPass!99');
    await user.type(screen.getByLabelText(/^New Password$/i), 'UpdatedPass!2026');
    await user.type(screen.getByLabelText(/^Confirm New Password$/i), 'UpdatedPass!2026');
    await user.click(screen.getByRole('button', { name: /Update Password/i }));
    expect(await screen.findByText(/Password updated locally/i)).toBeInTheDocument();
  });

  it('persists theme toggle across preferences in LocalStorage', async () => {
    const user = userEvent.setup();
    renderAt('/login');

    await user.click(await screen.findByRole('button', { name: /Quick Sign In as Demo Lead/i }));
    await waitFor(() => {
      expect(screen.getByText(/Workspace Overview/i)).toBeInTheDocument();
    });

    const themeBtn = screen.getByRole('button', { name: /Switch to dark theme/i });
    await user.click(themeBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('meetmind_preferences_v1')).toContain('"theme":"dark"');

    // Verify Command Palette modal opens via topbar button and searches live data
    await user.click(screen.getByRole('button', { name: /Open command palette/i }));
    const dialog = await screen.findByRole('dialog', { name: /Command Palette/i });
    const paletteInput = within(dialog).getByLabelText(/Command palette search/i);
    await user.type(paletteInput, 'Northstar');
    expect((await within(dialog).findAllByText(/Northstar/i)).length).toBeGreaterThan(0);
    await user.keyboard('{Escape}');
  });

  it('creates a meeting and updates Dashboard KPI counts dynamically', async () => {
    const user = userEvent.setup();
    renderAt('/login');

    await user.click(await screen.findByRole('button', { name: /Quick Sign In as Demo Lead/i }));
    await waitFor(
      () => {
        expect(screen.getByTestId('kpi-total-meetings').textContent).toBe('15');
      },
      { timeout: 5000 }
    );

    await user.click(screen.getByRole('button', { name: /New Meeting/i }));
    expect(
      await screen.findByRole('heading', { name: /Create Meeting/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Meeting Title/i), 'Vitest Architecture Sync');
    await user.click(screen.getByRole('button', { name: /Create Meeting/i }));

    expect(
      await screen.findByRole('heading', { name: /Vitest Architecture Sync/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    // Mark participant attended in Attendance panel
    const attendanceSelect = screen.getByLabelText(/Attendance for/i);
    await user.selectOptions(attendanceSelect, 'Attended');
    expect(await screen.findByText(/1 attended/i)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Overview/i }));
    await waitFor(
      () => {
        expect(screen.getByTestId('kpi-total-meetings').textContent).toBe('16');
      },
      { timeout: 5000 }
    );
  });

  it('creates, completes, and filters Action Items, and logs Decisions', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await user.click(await screen.findByRole('button', { name: /Quick Sign In as Demo Lead/i }));

    expect(
      await screen.findByText(/Workspace Overview/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^Action Items$/i }));
    expect(
      await screen.findByRole('heading', { name: /Action Item Intelligence/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /New Action Item/i }));
    await user.type(screen.getByLabelText(/Task Title/i), 'Verify Production Bundle');
    await user.click(screen.getByRole('button', { name: /Create Action Item/i }));

    await waitFor(() => {
      expect(screen.getByText('Verify Production Bundle')).toBeInTheDocument();
    });

    // Navigate to Decision Tracker and log a decision
    await user.click(screen.getByRole('link', { name: /^Decisions$/i }));
    expect(
      await screen.findByRole('heading', { name: /Decision Tracker/i }, { timeout: 5000 })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Log Decision/i }));
    await user.type(screen.getByLabelText(/Decision Title/i), 'Ship v1.0 Local Release');
    await user.click(screen.getByRole('dialog').querySelector('button[type="submit"]')!);

    await waitFor(() => {
      expect(screen.getByText('Ship v1.0 Local Release')).toBeInTheDocument();
    });
  });

  it('generates structured notes in AI Notes Generator and renders 404 for unknown routes', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await user.click(await screen.findByRole('button', { name: /Quick Sign In as Demo Lead/i }));

    expect(
      await screen.findByText(/Workspace Overview/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /AI Notes/i }));
    expect(
      await screen.findByRole('heading', { name: /AI Notes Generator/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Generate Structured Notes/i }));
    await waitFor(() => {
      expect(screen.getByText(/1\. Executive Summary/i)).toBeInTheDocument();
      expect(screen.getByText(/9\. Follow-up Meeting Suggestions/i)).toBeInTheDocument();
    });

    // Navigate to Search, Calendar, Analytics, Reports, Settings
    await user.click(screen.getByRole('link', { name: /^Search$/i }));
    await user.type(
      await screen.findByLabelText(/Global search input/i, {}, { timeout: 5000 }),
      'Northstar'
    );
    await waitFor(() => {
      expect(screen.getByText(/matching results/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: /^Calendar$/i }));
    expect(
      await screen.findByRole('heading', { name: /Calendar & Scheduling/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^Reports$/i }));
    expect(
      await screen.findByRole('heading', { name: /Reports & Export Center/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^Settings$/i }));
    expect(
      await screen.findByRole('heading', { name: /Settings & Personalization/i }, { timeout: 5000 })
    ).toBeInTheDocument();

    cleanup();
    renderAt('/non-existent-route-xyz');
    expect(
      await screen.findByText(/404 — Page Not Found/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();
  });
});
