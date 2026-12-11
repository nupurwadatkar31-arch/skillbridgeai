import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import AuthLayout from '../layout/AuthLayout';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { useAuth } from '../context/useAuth';

/**
 * Student Login Page connected to Flask + SQLite (/api/auth/login).
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const statusNotice = location.state?.notice;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="stack-md">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
            Sign in to SkillBridge AI
          </h1>
          <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
            Bridge Your Skills. Build Your Future.
          </p>
        </div>

        {statusNotice && (
          <DemoBanner tone="info" title="Notice">
            {statusNotice}
          </DemoBanner>
        )}

        {serverError && (
          <DemoBanner tone="warning" title="Sign In Failed">
            {serverError}
          </DemoBanner>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="student@college.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                if (serverError) setServerError('');
              }}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'login-email-err' : undefined}
              required
            />
            {errors.email && (
              <span id="login-email-err" className="form-error">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                if (serverError) setServerError('');
              }}
              aria-invalid={errors.password ? 'true' : 'false'}
              aria-describedby={errors.password ? 'login-password-err' : undefined}
              required
            />
            {errors.password && (
              <span id="login-password-err" className="form-error">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.password}
              </span>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            {submitting ? 'Signing In...' : 'Login to Dashboard'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', margin: 0, fontSize: '0.875rem' }}>
          New to SkillBridge AI?{' '}
          <Link to="/register" style={{ fontWeight: 700 }}>
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
