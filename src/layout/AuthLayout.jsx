import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import logoUrl from '../assets/logo.svg';

/**
 * Clean centered layout for Login and Registration pages.
 */
export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <header className="auth-header">
        <Link to="/" className="brand-link">
          <img src={logoUrl} alt="SkillBridge AI logo" className="brand-logo" />
          <span>SkillBridge AI</span>
        </Link>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontSize: '0.875rem',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
