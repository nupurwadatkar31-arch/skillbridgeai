import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import AuthLayout from '../layout/AuthLayout';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { useAuth } from '../context/useAuth';

const educationOptions = [
  'Bachelor of Technology (B.Tech / B.E.)',
  'Bachelor of Science (B.Sc / BCA)',
  'Master of Technology / Science (M.Tech / MCA)',
  'Master of Business Administration (MBA)',
  'Recent Graduate / Job Seeker',
];

/**
 * Student Registration Page connected to Flask + SQLite (/api/auth/register).
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    educationLevel: '',
    collegeName: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }

    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.educationLevel) {
      nextErrors.educationLevel = 'Please select your current education level.';
    }

    if (!formData.collegeName.trim()) {
      nextErrors.collegeName = 'Please enter your college or university name.';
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
      await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        educationLevel: formData.educationLevel,
        collegeName: formData.collegeName,
      });
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Could not create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="stack-md">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
            Join SkillBridge AI
          </h1>
          <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
            Create your student account to analyze skill gaps, resumes, and AI career roadmaps.
          </p>
        </div>

        {serverError && (
          <DemoBanner tone="warning" title="Registration Failed">
            {serverError}
          </DemoBanner>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="reg-fullName" className="form-label">
              Full Name
            </label>
            <input
              id="reg-fullName"
              name="fullName"
              type="text"
              className="form-input"
              placeholder="e.g. Aarav Sharma"
              value={formData.fullName}
              onChange={handleChange}
              aria-invalid={errors.fullName ? 'true' : 'false'}
              aria-describedby={errors.fullName ? 'reg-fullName-err' : undefined}
              required
            />
            {errors.fullName && (
              <span id="reg-fullName-err" className="form-error">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              Email Address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-input"
              placeholder="you@college.edu"
              value={formData.email}
              onChange={handleChange}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'reg-email-err' : undefined}
              required
            />
            {errors.email && (
              <span id="reg-email-err" className="form-error">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.email}
              </span>
            )}
          </div>

          <div className="grid-2" style={{ gap: 'var(--space-3)' }}>
            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                className="form-input"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
                aria-invalid={errors.password ? 'true' : 'false'}
                aria-describedby={errors.password ? 'reg-password-err' : undefined}
                required
              />
              {errors.password && (
                <span id="reg-password-err" className="form-error">
                  <AlertCircle size={14} aria-hidden="true" />
                  {errors.password}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirmPassword" className="form-label">
                Confirm Password
              </label>
              <input
                id="reg-confirmPassword"
                name="confirmPassword"
                type="password"
                className="form-input"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                aria-describedby={
                  errors.confirmPassword ? 'reg-confirmPassword-err' : undefined
                }
                required
              />
              {errors.confirmPassword && (
                <span id="reg-confirmPassword-err" className="form-error">
                  <AlertCircle size={14} aria-hidden="true" />
                  {errors.confirmPassword}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-education" className="form-label">
              Education Level
            </label>
            <select
              id="reg-education"
              name="educationLevel"
              className="form-select"
              value={formData.educationLevel}
              onChange={handleChange}
              aria-invalid={errors.educationLevel ? 'true' : 'false'}
              aria-describedby={errors.educationLevel ? 'reg-education-err' : undefined}
              required
            >
              <option value="">Select your education level</option>
              {educationOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.educationLevel && (
              <span id="reg-education-err" className="form-error">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.educationLevel}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-college" className="form-label">
              College / University Name
            </label>
            <input
              id="reg-college"
              name="collegeName"
              type="text"
              className="form-input"
              placeholder="e.g. National Institute of Technology"
              value={formData.collegeName}
              onChange={handleChange}
              aria-invalid={errors.collegeName ? 'true' : 'false'}
              aria-describedby={errors.collegeName ? 'reg-college-err' : undefined}
              required
            />
            {errors.collegeName && (
              <span id="reg-college-err" className="form-error">
                <AlertCircle size={14} aria-hidden="true" />
                {errors.collegeName}
              </span>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Register'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', margin: 0, fontSize: '0.875rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ fontWeight: 700 }}>
            Login here
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
