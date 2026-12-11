import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logoUrl from '../assets/logo.svg';
import Button from './Button';

/**
 * Public landing page navigation bar with responsive mobile drawer.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="public-navbar">
      <div className="container public-navbar__inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <img src={logoUrl} alt="SkillBridge AI logo" className="brand-logo" />
          <span>SkillBridge AI</span>
        </Link>

        <nav className="public-nav-links" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
          <Link to="/dashboard">Dashboard</Link>
        </nav>

        <div className="public-nav-actions">
          <Button to="/login" variant="ghost">
            Login
          </Button>
          <Button to="/register" variant="primary">
            Get Started
          </Button>
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav
        className={`public-mobile-drawer ${mobileOpen ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
      >
        <a href="#features" onClick={closeMenu}>
          Features
        </a>
        <a href="#how-it-works" onClick={closeMenu}>
          How It Works
        </a>
        <a href="#about" onClick={closeMenu}>
          About
        </a>
        <Link to="/dashboard" onClick={closeMenu}>
          Dashboard
        </Link>
        <Button to="/login" variant="outline" fullWidth onClick={closeMenu}>
          Login
        </Button>
        <Button to="/register" variant="primary" fullWidth onClick={closeMenu}>
          Get Started
        </Button>
      </nav>
    </header>
  );
}
