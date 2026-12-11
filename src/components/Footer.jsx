import { Link } from 'react-router-dom';
import logoUrl from '../assets/logo.svg';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Landing page footer with quick links and Phase 1 roadmap info.
 */
export default function Footer() {
  return (
    <footer className="public-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack-sm">
            <div className="brand-link">
              <img src={logoUrl} alt="SkillBridge AI logo" className="brand-logo" />
              <span className="footer-brand-name">SkillBridge AI</span>
            </div>
            <p style={{ maxWidth: '40ch', fontSize: '0.875rem', color: '#94a3b8' }}>
              Intelligent Skill Gap Analysis &amp; Career Guidance System. Bridge Your Skills.
              Build Your Future.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Platform</h3>
            <ul className="footer-links">
              <li>
                <a href="#features">Features</a>
              </li>
              <li>
                <a href="#how-it-works">How It Works</a>
              </li>
              <li>
                <a href="#about">About SkillBridge AI</a>
              </li>
              <li>
                <Link to="/dashboard">Student Dashboard</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Modules</h3>
            <ul className="footer-links">
              <li>
                <Link to="/resume-analyzer">AI Resume Analyzer</Link>
              </li>
              <li>
                <Link to="/skill-gap">Skill Gap Analysis</Link>
              </li>
              <li>
                <Link to="/roadmap">Learning Roadmap</Link>
              </li>
              <li>
                <Link to="/assistant">AI Career Assistant</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account</h3>
            <ul className="footer-links">
              <li>
                <Link to="/login">Login</Link>
              </li>
              <li>
                <Link to="/register">Register</Link>
              </li>
              <li>
                <Link to="/profile">My Profile</Link>
              </li>
              <li>
                <Link to="/settings">Settings</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} SkillBridge AI — Intelligent Skill Gap Analysis &amp; Career Guidance
            System.
          </span>
          <span>Bridge Your Skills. Build Your Future.</span>
        </div>
      </div>
    </footer>
  );
}
