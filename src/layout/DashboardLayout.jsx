import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Badge from '../components/Badge';
import { useAuth } from '../context/useAuth';

const routeTitles = {
  '/dashboard': 'Student Dashboard',
  '/profile': 'My Profile',
  '/resume-analyzer': 'Resume Analyzer',
  '/skill-assessment': 'Skill Assessment',
  '/skill-gap': 'Skill Gap Analysis',
  '/careers': 'Career Recommendations',
  '/roadmap': 'Learning Roadmap',
  '/progress': 'Progress Tracker',
  '/assistant': 'AI Career Assistant',
  '/settings': 'Settings',
};

/**
 * Shared layout shell for all authenticated student workspace pages.
 */
export default function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();

  const currentTitle = routeTitles[pathname] || 'SkillBridge AI';

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="app-main-wrapper">
        <header className="app-topbar">
          <div className="app-topbar__left">
            <button
              type="button"
              className="app-topbar__mobile-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation sidebar"
            >
              <Menu size={20} />
            </button>
            <h1 className="app-topbar__title">{currentTitle}</h1>
          </div>

          <div className="app-topbar__right">
            <Badge tone="green">Flask + SQLite Live</Badge>
            <Link to="/profile" className="topbar-user-pill">
              <span className="user-avatar-sm" aria-hidden="true">
                {user?.initials || 'SG'}
              </span>
              <span className="topbar-user-name">{user?.fullName || 'Student'}</span>
            </Link>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
