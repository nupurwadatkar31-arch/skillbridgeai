import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileSearch,
  ClipboardCheck,
  Target,
  Briefcase,
  Map,
  TrendingUp,
  Bot,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import logoUrl from '../assets/logo.svg';
import { useAuth } from '../context/useAuth';

const mainMenuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', path: '/profile', icon: User },
  { label: 'Resume Analyzer', path: '/resume-analyzer', icon: FileSearch },
  { label: 'Skill Assessment', path: '/skill-assessment', icon: ClipboardCheck },
  { label: 'Skill Gap Analysis', path: '/skill-gap', icon: Target },
  { label: 'Career Recommendations', path: '/careers', icon: Briefcase },
  { label: 'Learning Roadmap', path: '/roadmap', icon: Map },
  { label: 'Progress Tracker', path: '/progress', icon: TrendingUp },
  { label: 'AI Career Assistant', path: '/assistant', icon: Bot },
];

/**
 * Collapsible and mobile-friendly sidebar navigation with all 11 required items.
 */
export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    onCloseMobile();
    navigate('/login', {
      state: { notice: 'You have been signed out cleanly.' },
    });
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'is-open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${
          mobileOpen ? 'is-mobile-open' : ''
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="sidebar__header">
          <NavLink to="/" className="sidebar__brand" onClick={onCloseMobile}>
            <img src={logoUrl} alt="SkillBridge AI" className="brand-logo" />
            <span className="sidebar__brand-text">SkillBridge AI</span>
          </NavLink>

          <button
            type="button"
            className="sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="sidebar__nav">
          <div className="sidebar-nav__section-title">Student Workspace</div>
          {mainMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `sidebar-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                <Icon className="sidebar-nav__icon" aria-hidden="true" />
                <span className="sidebar-nav__label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            title={collapsed ? 'Settings' : undefined}
            className={({ isActive }) =>
              `sidebar-nav__link ${isActive ? 'is-active' : ''}`
            }
          >
            <Settings className="sidebar-nav__icon" aria-hidden="true" />
            <span className="sidebar-nav__label">Settings</span>
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className="sidebar-nav__link sidebar-nav__logout"
          >
            <LogOut className="sidebar-nav__icon" aria-hidden="true" />
            <span className="sidebar-nav__label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
