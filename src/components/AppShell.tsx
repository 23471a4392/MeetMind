import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Moon,
  Scale,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CommandPalette } from './CommandPalette';

const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Overview',
  meetings: 'Meetings',
  new: 'New Meeting',
  capture: 'Capture Studio',
  transcripts: 'Transcript Editor',
  'notes-generator': 'AI Notes Generator',
  notes: 'Notes Library',
  'action-items': 'Action Items',
  decisions: 'Decision Tracker',
  calendar: 'Calendar',
  search: 'Search Intelligence',
  analytics: 'Analytics',
  reports: 'Reports & Export',
  notifications: 'Notifications',
  profile: 'Profile',
  settings: 'Settings',
  help: 'Help & Docs',
};

export const AppShell: React.FC = () => {
  const { currentUser, db, preferences, updatePreferences, toggleTheme, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(
    () => db.notifications.filter((n) => !n.read).length,
    [db.notifications]
  );

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  // Global search keyboard shortcut (Ctrl+K or Cmd+K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Click outside to close profile dropdown
  useEffect(() => {
    if (!profileMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [profileMenuOpen]);

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    return segments.map((seg, idx) => ({
      label: ROUTE_LABELS[seg] ?? (seg.length > 16 ? `${seg.slice(0, 14)}…` : seg),
      to: `/${segments.slice(0, idx + 1).join('/')}`,
      isLast: idx === segments.length - 1,
    }));
  }, [location.pathname]);

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/meetings', label: 'Meetings', icon: Users },
    { to: '/capture', label: 'Capture Studio', icon: Mic },
    { to: '/notes-generator', label: 'AI Notes', icon: Sparkles },
    { to: '/notes', label: 'Notes Library', icon: FileText },
    { to: '/action-items', label: 'Action Items', icon: CheckSquare },
    { to: '/decisions', label: 'Decisions', icon: Scale },
    { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/reports', label: 'Reports', icon: FileDown },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const collapsed = preferences.sidebarCollapsed;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <Link to="/dashboard" className="brand-mark">
            <span className="brand-badge">M</span>
            {!collapsed && <span>MeetMind</span>}
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => updatePreferences({ sidebarCollapsed: !collapsed })}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          {mobileOpen && (
            <button
              type="button"
              className="btn btn-ghost btn-icon mobile-menu-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={17} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/help"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={collapsed ? 'Help & Docs' : undefined}
          >
            <HelpCircle size={17} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Help & Docs</span>}
          </NavLink>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-ghost btn-icon mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/dashboard">MeetMind</Link>
              {breadcrumbs.map((b) => (
                <React.Fragment key={b.to}>
                  <span>/</span>
                  {b.isLast ? <strong>{b.label}</strong> : <Link to={b.to}>{b.label}</Link>}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="search-shortcut-btn"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
            >
              <span className="flex items-center gap-2">
                <Search size={14} />
                <span className="search-shortcut-text">Search meetings, notes…</span>
              </span>
              <span className="kbd">Ctrl+K</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${preferences.theme === 'light' ? 'dark' : 'light'} theme`}
              title={`Theme: ${preferences.theme} (click to switch)`}
            >
              {preferences.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => navigate('/notifications')}
              aria-label="Open notifications"
              style={{ position: 'relative' }}
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'var(--accent-primary)',
                  }}
                />
              )}
            </button>

            <div className="dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 4,
                    background: 'var(--accent-primary)',
                    color: 'var(--text-inverse)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {currentUser?.avatarInitials ?? 'MM'}
                </span>
                <span style={{ maxWidth: 110 }} className="truncate">
                  {currentUser?.name ?? 'Guest'}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="dropdown-menu" role="menu">
                  <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--border-subtle)', marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{currentUser?.name}</div>
                    <div className="muted truncate" style={{ fontSize: 11 }}>
                      {currentUser?.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => navigate('/profile')}
                  >
                    <User size={14} /> Profile
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => navigate('/settings')}
                  >
                    <Settings size={14} /> Settings
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => navigate('/help')}
                  >
                    <HelpCircle size={14} /> Help & Documentation
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    style={{ color: 'var(--accent-danger)' }}
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="page-content">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
};
