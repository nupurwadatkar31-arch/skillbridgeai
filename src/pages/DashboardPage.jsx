import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Layers,
  CheckCircle2,
  TrendingUp,
  Briefcase,
  FileSearch,
  ClipboardCheck,
  Target,
  Map,
  Bot,
  ArrowRight,
} from 'lucide-react';
import Card from '../components/Card';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { apiRequest } from '../services/api';

const quickActions = [
  {
    title: 'Resume Analyzer',
    description: 'Upload a PDF resume to extract skills and match score.',
    to: '/resume-analyzer',
    icon: FileSearch,
  },
  {
    title: 'Skill Assessment',
    description: 'Take interactive Python, SQL, and aptitude checks.',
    to: '/skill-assessment',
    icon: ClipboardCheck,
  },
  {
    title: 'Skill Gap Analysis',
    description: 'Compare your stored skills against target careers.',
    to: '/skill-gap',
    icon: Target,
  },
  {
    title: 'Learning Roadmap',
    description: 'Track Week 1–4 milestones saved in SQLite.',
    to: '/roadmap',
    icon: Map,
  },
  {
    title: 'AI Career Assistant',
    description: 'Ask career questions powered by your profile data.',
    to: '/assistant',
    icon: Bot,
  },
];

/**
 * Main Student Dashboard powered by Flask + SQLite (/api/dashboard).
 */
export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/dashboard')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load dashboard.');
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <DemoBanner tone="warning" title="Dashboard Error">
        {error}
      </DemoBanner>
    );
  }

  if (!data) {
    return <p className="text-secondary">Loading dashboard metrics...</p>;
  }

  const { profile, overview } = data;

  return (
    <div className="stack-lg">
      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div>
          <h1>Welcome back, {profile.fullName}!</h1>
          <p>
            {profile.educationLevel} • {profile.major} ({profile.collegeName})
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Button to="/skill-gap" variant="primary">
            View Skill Gap
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <Button to="/roadmap" variant="outline">
            Continue Roadmap
          </Button>
        </div>
      </section>

      {/* KPI Metrics Row */}
      <section className="grid-stats" aria-label="Career and learning overview">
        <StatCard
          label="Career Readiness"
          value={`${overview.careerReadinessScore}%`}
          meta={`For target: ${overview.targetRole}`}
          icon={Award}
          tone="purple"
        />
        <StatCard
          label="Current Skill Count"
          value={overview.currentSkillCount}
          meta="Stored in your SQLite profile"
          icon={Layers}
          tone="blue"
        />
        <StatCard
          label="Completed Goals"
          value={`${overview.completedLearningGoals} / ${overview.totalLearningGoals}`}
          meta="Roadmap milestones finished"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Overall Progress"
          value={`${overview.overallLearningProgress}%`}
          meta="Roadmap completion rate"
          icon={TrendingUp}
          tone="amber"
        />
      </section>

      {/* Main Two-Column Content */}
      <div className="grid-dashboard">
        <div className="stack-lg">
          <Card
            title="Quick Actions"
            subtitle="Jump straight into any career development module"
          >
            <div className="quick-action-grid">
              {quickActions.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.to} to={item.to} className="quick-action-card">
                    <div className="feature-icon-box" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                    <span className="text-secondary" style={{ fontSize: '0.8125rem' }}>
                      {item.description}
                    </span>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card
            title="Recent Activity"
            subtitle="Live activity log from your SQLite workspace"
            action={
              <Button to="/progress" variant="ghost" size="sm">
                Full Tracker
              </Button>
            }
          >
            <ul className="activity-list">
              {overview.recentActivity.map((activity) => (
                <li key={activity.id} className="activity-item">
                  <span className="activity-dot" aria-hidden="true" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{activity.title}</div>
                    <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                      {activity.category} • {activity.time}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right Summary Column */}
        <div className="stack-lg">
          <Card
            title="Recommended Career Role"
            subtitle="Highest match based on your current skills"
            action={<Badge tone="green">{overview.recommendedMatch}% Match</Badge>}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="stat-card__icon stat-card__icon--purple" aria-hidden="true">
                <Briefcase size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.125rem' }}>
                  {overview.recommendedRole}
                </div>
                <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                  Computed from stored skill scores
                </div>
              </div>
            </div>

            <div className="stack-sm">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                }}
              >
                <span>Role Readiness</span>
                <span>{overview.recommendedMatch}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill progress-fill--green"
                  style={{ inlineSize: `${overview.recommendedMatch}%` }}
                />
              </div>
            </div>

            <Button to="/careers" variant="outline" fullWidth>
              Explore Career Matches
            </Button>
          </Card>

          <Card
            title="Student Profile Summary"
            action={
              <Button to="/profile" variant="ghost" size="sm">
                Edit
              </Button>
            }
          >
            <div className="stack-sm">
              <div>
                <div style={{ fontWeight: 700 }}>{profile.fullName}</div>
                <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                  {profile.email}
                </div>
              </div>
              <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                <strong>Target Role:</strong> {profile.targetRole}
              </div>
              <div className="tag-list">
                {profile.currentSkills.map((skill) => (
                  <span key={skill.name} className="skill-chip">
                    {skill.name} ({skill.score}%)
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
