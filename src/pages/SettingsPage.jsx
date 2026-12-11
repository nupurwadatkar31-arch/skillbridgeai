import { useState } from 'react';
import { Save } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../services/api';

/**
 * Settings Page persisted to Flask + SQLite (/api/settings).
 */
export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const initialSettings = user?.settings || {
    preferredRole: 'Data Analyst',
    weeklyGoalHours: 8,
    experienceLevel: 'Final-Year Student',
    weeklyDigest: true,
    roadmapReminders: true,
    assessmentAlerts: false,
  };

  const [settings, setSettings] = useState(initialSettings);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSavedNotice('');
    setErrorNotice('');

    try {
      const res = await apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({
          ...settings,
          weeklyGoalHours: Number(settings.weeklyGoalHours),
        }),
      });
      setUser(res.profile);
      setSavedNotice('Preferences saved to SQLite database.');
    } catch (err) {
      setErrorNotice(err.message || 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Settings</h1>
          <p className="page-header__subtitle">
            Customize your learning targets, career preferences, and notification options.
          </p>
        </div>
      </div>

      {savedNotice && (
        <DemoBanner tone="success" title="Saved">
          {savedNotice}
        </DemoBanner>
      )}
      {errorNotice && (
        <DemoBanner tone="warning" title="Error">
          {errorNotice}
        </DemoBanner>
      )}

      <form onSubmit={handleSave} className="stack-lg">
        <div className="grid-2">
          <Card
            title="Career &amp; Learning Preferences"
            subtitle="Tailor your dashboard and roadmap defaults"
          >
            <div className="form-group">
              <label htmlFor="set-role" className="form-label">
                Preferred Target Role
              </label>
              <select
                id="set-role"
                className="form-select"
                value={settings.preferredRole}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, preferredRole: e.target.value }))
                }
              >
                <option value="Data Analyst">Data Analyst</option>
                <option value="Python Developer">Python Developer</option>
                <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                <option value="Business Analyst">Business Analyst</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="set-hours" className="form-label">
                Weekly Study Goal (Hours)
              </label>
              <select
                id="set-hours"
                className="form-select"
                value={String(settings.weeklyGoalHours)}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, weeklyGoalHours: Number(e.target.value) }))
                }
              >
                <option value="4">4 hours / week (Light)</option>
                <option value="8">8 hours / week (Recommended)</option>
                <option value="12">12 hours / week (Intensive)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="set-level" className="form-label">
                Current Academic / Career Stage
              </label>
              <select
                id="set-level"
                className="form-select"
                value={settings.experienceLevel}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, experienceLevel: e.target.value }))
                }
              >
                <option value="1st–2nd Year Student">1st–2nd Year Student</option>
                <option value="3rd Year Student">3rd Year Student</option>
                <option value="Final-Year Student">Final-Year Student</option>
                <option value="Fresh Graduate">Fresh Graduate</option>
              </select>
            </div>
          </Card>

          <Card
            title="Notifications"
            subtitle="Saved directly in your SQLite student record"
          >
            <div className="toggle-row">
              <div>
                <strong>Weekly Progress Digest</strong>
                <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                  Summary of completed skills and hours logged.
                </div>
              </div>
              <input
                type="checkbox"
                className="toggle-checkbox"
                aria-label="Weekly Progress Digest"
                checked={settings.weeklyDigest}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, weeklyDigest: e.target.checked }))
                }
              />
            </div>

            <div className="toggle-row">
              <div>
                <strong>Roadmap Milestone Reminders</strong>
                <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                  Gentle nudges for unfinished weekly tasks.
                </div>
              </div>
              <input
                type="checkbox"
                className="toggle-checkbox"
                aria-label="Roadmap Milestone Reminders"
                checked={settings.roadmapReminders}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, roadmapReminders: e.target.checked }))
                }
              />
            </div>

            <div className="toggle-row">
              <div>
                <strong>New Skill Assessment Alerts</strong>
                <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                  Notify when new role-specific quizzes are added.
                </div>
              </div>
              <input
                type="checkbox"
                className="toggle-checkbox"
                aria-label="New Skill Assessment Alerts"
                checked={settings.assessmentAlerts}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, assessmentAlerts: e.target.checked }))
                }
              />
            </div>
          </Card>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </form>
    </div>
  );
}
