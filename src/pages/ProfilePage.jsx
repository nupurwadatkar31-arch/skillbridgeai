import { useEffect, useState } from 'react';
import { Pencil, Save, X, GraduationCap, FolderGit2, Plus, Trash2 } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../services/api';

const emptyProjectForm = {
  title: '',
  role: 'Personal Project',
  period: '2026',
  toolsText: '',
  summary: '',
};

/**
 * My Profile Page connected to Flask + SQLite (/api/profile and /api/profile/projects).
 */
export default function ProfilePage() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [saveMessage, setSaveMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/profile')
      .then((res) => {
        if (active) {
          setProfile(res.profile);
          setDraft(res.profile);
        }
      })
      .catch((err) => {
        if (active) setErrorMessage(err.message || 'Could not load profile.');
      });
    return () => {
      active = false;
    };
  }, []);

  const startEditing = () => {
    setDraft({
      ...profile,
      interestsText: (profile.careerInterests || []).join(', '),
    });
    setSaveMessage('');
    setErrorMessage('');
    setIsEditing(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    const parsedInterests = (draft.interestsText || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    try {
      const res = await apiRequest('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: draft.fullName,
          educationLevel: draft.educationLevel,
          collegeName: draft.collegeName,
          major: draft.major,
          graduationYear: draft.graduationYear,
          location: draft.location,
          targetRole: draft.targetRole,
          bio: draft.bio,
          careerInterests: parsedInterests,
        }),
      });
      setProfile(res.profile);
      setUser(res.profile);
      setIsEditing(false);
      setSaveMessage('Profile changes saved to SQLite database.');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save profile.');
    }
  };

  const handleAddSkill = async () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    setErrorMessage('');
    try {
      const res = await apiRequest('/api/profile/skills', {
        method: 'POST',
        body: JSON.stringify({ name: trimmed, score: 65, level: 'Intermediate' }),
      });
      setProfile(res.profile);
      setDraft(res.profile);
      setNewSkill('');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to add skill.');
    }
  };

  const handleRemoveSkill = async (skillName) => {
    setErrorMessage('');
    try {
      const res = await apiRequest(`/api/profile/skills/${encodeURIComponent(skillName)}`, {
        method: 'DELETE',
      });
      setProfile(res.profile);
      setDraft(res.profile);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to remove skill.');
    }
  };

  const handleAddProject = async (event) => {
    event.preventDefault();
    if (!projectForm.title.trim()) return;
    setErrorMessage('');

    const tools = projectForm.toolsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      const res = await apiRequest('/api/profile/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: projectForm.title,
          role: projectForm.role,
          period: projectForm.period,
          summary: projectForm.summary,
          tools,
        }),
      });
      setProfile(res.profile);
      setProjectForm(emptyProjectForm);
      setShowProjectForm(false);
      setSaveMessage('Project added to your portfolio.');
    } catch (err) {
      setErrorMessage(err.message || 'Could not add project.');
    }
  };

  const handleDeleteProject = async (projectId) => {
    setErrorMessage('');
    try {
      const res = await apiRequest(`/api/profile/projects/${projectId}`, {
        method: 'DELETE',
      });
      setProfile(res.profile);
      setSaveMessage('Project removed from your portfolio.');
    } catch (err) {
      setErrorMessage(err.message || 'Could not delete project.');
    }
  };

  if (!profile) {
    return errorMessage ? (
      <DemoBanner tone="warning" title="Error">
        {errorMessage}
      </DemoBanner>
    ) : (
      <p className="text-secondary">Loading student profile...</p>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">My Profile</h1>
          <p className="page-header__subtitle">
            Manage your academic background, career goals, skills, and project experience.
          </p>
        </div>

        {!isEditing && (
          <Button onClick={startEditing} variant="primary">
            <Pencil size={16} aria-hidden="true" />
            Edit Profile
          </Button>
        )}
      </div>

      {saveMessage && (
        <DemoBanner tone="success" title="Saved">
          {saveMessage}
        </DemoBanner>
      )}
      {errorMessage && (
        <DemoBanner tone="warning" title="Notice">
          {errorMessage}
        </DemoBanner>
      )}

      <Card>
        <div className="profile-banner">
          <div className="profile-identity">
            <div className="profile-avatar-lg" aria-hidden="true">
              {profile.initials}
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{profile.fullName}</h2>
              <p className="text-secondary" style={{ margin: '0.25rem 0' }}>
                {profile.email} • {profile.location}
              </p>
              <div className="tag-list">
                <Badge tone="purple">Target: {profile.targetRole}</Badge>
                <Badge tone="blue">Class of {profile.graduationYear}</Badge>
              </div>
            </div>
          </div>
        </div>
        <p className="text-secondary" style={{ margin: 0 }}>
          {profile.bio}
        </p>
      </Card>

      {isEditing ? (
        <Card title="Edit Profile Information" subtitle="Changes persist in SQLite">
          <form onSubmit={handleSave} className="stack-md">
            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="prof-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  className="form-input"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-role" className="form-label">
                  Target Career Role
                </label>
                <select
                  id="prof-role"
                  className="form-select"
                  value={draft.targetRole}
                  onChange={(e) => setDraft({ ...draft, targetRole: e.target.value })}
                >
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="Python Developer">Python Developer</option>
                  <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                  <option value="Business Analyst">Business Analyst</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="prof-edu" className="form-label">
                  Education Level
                </label>
                <input
                  id="prof-edu"
                  className="form-input"
                  value={draft.educationLevel}
                  onChange={(e) => setDraft({ ...draft, educationLevel: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-college" className="form-label">
                  College / University
                </label>
                <input
                  id="prof-college"
                  className="form-input"
                  value={draft.collegeName}
                  onChange={(e) => setDraft({ ...draft, collegeName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-major" className="form-label">
                  Major / Specialization
                </label>
                <input
                  id="prof-major"
                  className="form-input"
                  value={draft.major}
                  onChange={(e) => setDraft({ ...draft, major: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-grad-year" className="form-label">
                  Graduation Year
                </label>
                <input
                  id="prof-grad-year"
                  className="form-input"
                  value={draft.graduationYear}
                  onChange={(e) => setDraft({ ...draft, graduationYear: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prof-interests" className="form-label">
                Career Interests (comma-separated)
              </label>
              <input
                id="prof-interests"
                className="form-input"
                placeholder="e.g. Data Analytics, Python Development, Machine Learning"
                value={draft.interestsText || ''}
                onChange={(e) => setDraft({ ...draft, interestsText: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-bio" className="form-label">
                Short Bio
              </label>
              <textarea
                id="prof-bio"
                className="form-textarea"
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-new-skill" className="form-label">
                Manage Current Skills
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="prof-new-skill"
                  className="form-input"
                  placeholder="Add a skill (e.g. Data Visualization)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                />
                <Button type="button" variant="outline" onClick={handleAddSkill}>
                  <Plus size={16} aria-hidden="true" />
                  Add
                </Button>
              </div>
              <div className="tag-list" style={{ marginTop: '0.75rem' }}>
                {profile.currentSkills.map((skill) => (
                  <span key={skill.name} className="skill-chip">
                    {skill.name}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.name)}
                      aria-label={`Remove ${skill.name}`}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'inline-flex',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Save size={16} aria-hidden="true" />
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <>
          <div className="grid-2">
            <Card title="Education Details">
              <div className="stack-sm">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="stat-card__icon stat-card__icon--blue" aria-hidden="true">
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{profile.educationLevel}</div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                      {profile.major}
                    </div>
                  </div>
                </div>
                <div className="text-secondary" style={{ fontSize: '0.9rem' }}>
                  <strong>Institution:</strong> {profile.collegeName}
                </div>
                <div className="text-secondary" style={{ fontSize: '0.9rem' }}>
                  <strong>Expected Graduation:</strong> {profile.graduationYear}
                </div>
              </div>
            </Card>

            <Card title="Career Interests">
              <p className="text-secondary" style={{ margin: 0, fontSize: '0.875rem' }}>
                Selected domains used to personalize recommendations:
              </p>
              <div className="tag-list">
                {profile.careerInterests.map((interest) => (
                  <Badge key={interest} tone="purple">
                    {interest}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>

          <Card title="Current Skills" subtitle="Synced across assessments, resume scans, and edits">
            <div className="grid-3">
              {profile.currentSkills.map((skill) => (
                <div
                  key={skill.name}
                  style={{
                    padding: 'var(--space-4)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg-page)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <strong>{skill.name}</strong>
                    <Badge tone="blue">{skill.level}</Badge>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ inlineSize: `${skill.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Projects &amp; Portfolio"
            subtitle="Add or remove projects stored in your SQLite account"
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowProjectForm((prev) => !prev)}
              >
                <Plus size={15} aria-hidden="true" />
                {showProjectForm ? 'Close Form' : 'Add Project'}
              </Button>
            }
          >
            {showProjectForm && (
              <form
                onSubmit={handleAddProject}
                className="stack-sm"
                style={{
                  padding: 'var(--space-4)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg-page)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="grid-2" style={{ gap: 'var(--space-3)' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="proj-title" className="form-label">
                      Project Title
                    </label>
                    <input
                      id="proj-title"
                      className="form-input"
                      placeholder="e.g. Sales Forecasting Dashboard"
                      value={projectForm.title}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="proj-period" className="form-label">
                      Period
                    </label>
                    <input
                      id="proj-period"
                      className="form-input"
                      placeholder="e.g. Spring 2026"
                      value={projectForm.period}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, period: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="proj-tools" className="form-label">
                    Tools Used (comma-separated)
                  </label>
                  <input
                    id="proj-tools"
                    className="form-input"
                    placeholder="e.g. Python, SQL, Power BI"
                    value={projectForm.toolsText}
                    onChange={(e) =>
                      setProjectForm((prev) => ({ ...prev, toolsText: e.target.value }))
                    }
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="proj-summary" className="form-label">
                    Summary &amp; Measurable Outcome
                  </label>
                  <textarea
                    id="proj-summary"
                    className="form-textarea"
                    placeholder="Briefly describe what you built and the results achieved."
                    value={projectForm.summary}
                    onChange={(e) =>
                      setProjectForm((prev) => ({ ...prev, summary: e.target.value }))
                    }
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowProjectForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Save Project
                  </Button>
                </div>
              </form>
            )}

            {profile.projects.length > 0 ? (
              <div className="grid-2">
                {profile.projects.map((project) => (
                  <div key={project.id} className="activity-item" style={{ flexDirection: 'column' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        inlineSize: '100%',
                        gap: '0.5rem',
                      }}
                    >
                      <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <FolderGit2 size={16} aria-hidden="true" />
                        {project.title}
                      </strong>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                          {project.period}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteProject(project.id)}
                          aria-label={`Delete ${project.title}`}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </div>
                    <p className="text-secondary" style={{ margin: 0, fontSize: '0.875rem' }}>
                      {project.summary}
                    </p>
                    <div className="tag-list">
                      {project.tools.map((tool) => (
                        <span key={tool} className="skill-chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-secondary" style={{ margin: 0 }}>
                No projects yet. Click <strong>Add Project</strong> to showcase your work.
              </p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
