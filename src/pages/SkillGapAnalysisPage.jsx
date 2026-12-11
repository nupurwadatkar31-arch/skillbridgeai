import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { CheckCircle2, AlertTriangle, BookOpen } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import { apiRequest } from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const roleOptions = [
  { id: 'data-analyst', title: 'Data Analyst' },
  { id: 'python-developer', title: 'Python Developer' },
  { id: 'ml-engineer', title: 'Machine Learning Engineer' },
  { id: 'business-analyst', title: 'Business Analyst' },
];

/**
 * Skill Gap Analysis Page powered by Flask + SQLite (/api/skill-gap).
 */
export default function SkillGapAnalysisPage() {
  const [selectedRoleId, setSelectedRoleId] = useState('data-analyst');
  const [gapData, setGapData] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest(`/api/skill-gap?role=${encodeURIComponent(selectedRoleId)}`)
      .then((res) => {
        if (active) setGapData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedRoleId]);

  if (!gapData) {
    return <p className="text-secondary">Loading skill gap comparison...</p>;
  }

  const {
    role,
    matchPercentage,
    skills,
    metSkills,
    weakSkills = [],
    missingSkills = [],
    gapSkills,
    recommendedTopics = [],
  } = gapData;

  const chartData = {
    labels: skills.map((s) => s.name),
    datasets: [
      {
        label: 'Your Current Level',
        data: skills.map((s) => s.current),
        backgroundColor: '#5b46f6',
        borderRadius: 6,
      },
      {
        label: `${role.title} Target`,
        data: skills.map((s) => s.target),
        backgroundColor: '#cbd5e1',
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value) => `${value}%`,
        },
      },
    },
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Skill Gap Analysis</h1>
          <p className="page-header__subtitle">
            Compare your current, weak, and missing skills against target career requirements.
          </p>
        </div>

        <div style={{ minInlineSize: '240px' }}>
          <label htmlFor="target-career-select" className="visually-hidden">
            Select target career
          </label>
          <select
            id="target-career-select"
            className="form-select"
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
          >
            {roleOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                Target: {opt.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Card
        title={`${role.title} — Skill Match Overview`}
        subtitle={role.focusNote}
        action={<Badge tone="purple">{matchPercentage}% Overall Match</Badge>}
      >
        <div className="grid-stats">
          <div className="preview-metric-box">
            <strong>{matchPercentage}%</strong>
            <span>Computed Role Match</span>
          </div>
          <div className="preview-metric-box">
            <strong>{metSkills.length}</strong>
            <span>Strong Skills On Target</span>
          </div>
          <div className="preview-metric-box">
            <strong>{weakSkills.length}</strong>
            <span>Weak Skills (Below Target)</span>
          </div>
          <div className="preview-metric-box">
            <strong>{missingSkills.length}</strong>
            <span>Missing Skills (0%)</span>
          </div>
        </div>
      </Card>

      <Card
        title="Visual Skill Comparison"
        subtitle="Your stored proficiency vs. target role expectation"
      >
        <div className="chart-wrapper">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </Card>

      <div className="grid-2">
        <Card
          title="Current Strong Skills"
          subtitle="Competencies meeting target expectations"
        >
          {metSkills.length > 0 ? (
            <div className="stack-sm">
              {metSkills.map((skill) => (
                <div key={skill.name} className="activity-item">
                  <CheckCircle2
                    size={18}
                    style={{ color: 'var(--color-success-600)', flexShrink: 0, marginTop: 2 }}
                    aria-hidden="true"
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{skill.name}</strong>
                      <span className="text-muted" style={{ fontSize: '0.8125rem' }}>
                        {skill.current}% / {skill.target}%
                      </span>
                    </div>
                    <div className="progress-track" style={{ marginTop: '0.4rem' }}>
                      <div
                        className="progress-fill progress-fill--green"
                        style={{ inlineSize: `${skill.current}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-secondary">
              Complete assessments or update your profile skills to see met targets here.
            </p>
          )}
        </Card>

        <Card
          title="Weak &amp; Missing Skills (Improvement Priorities)"
          subtitle="Ranked by gap severity for your Learning Roadmap"
          action={
            <Button to="/roadmap" variant="outline" size="sm">
              Open Roadmap
            </Button>
          }
        >
          {gapSkills.length > 0 ? (
            <div className="stack-sm">
              {gapSkills.map((skill) => (
                <div key={skill.name} className="activity-item">
                  <AlertTriangle
                    size={18}
                    style={{
                      color:
                        skill.status === 'missing'
                          ? 'var(--color-danger-600)'
                          : 'var(--color-warning-600)',
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                    aria-hidden="true"
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <strong>{skill.name}</strong>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <Badge tone={skill.status === 'missing' ? 'red' : 'amber'}>
                          {skill.status === 'missing' ? 'Missing' : 'Weak'} (-{skill.gap}%)
                        </Badge>
                        <Badge tone={skill.priority === 'High' ? 'purple' : 'neutral'}>
                          {skill.priority} Priority
                        </Badge>
                      </div>
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                      Current: {skill.current}% • Target: {skill.target}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-secondary">Great job! You meet all core targets for this role.</p>
          )}
        </Card>
      </div>

      {recommendedTopics.length > 0 && (
        <Card
          title="Recommended Learning Topics"
          subtitle="Focused topics to close your top priority skill gaps"
        >
          <div className="grid-2">
            {recommendedTopics.map((group) => (
              <div key={group.skill} className="activity-item" style={{ flexDirection: 'column' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    inlineSize: '100%',
                    alignItems: 'center',
                  }}
                >
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <BookOpen size={15} style={{ color: 'var(--color-purple-600)' }} />
                    {group.skill}
                  </strong>
                  <Badge tone={group.priority === 'High' ? 'amber' : 'blue'}>
                    {group.priority} Priority
                  </Badge>
                </div>
                <ul
                  className="text-secondary"
                  style={{ margin: 0, paddingInlineStart: '1.25rem', fontSize: '0.875rem' }}
                >
                  {group.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
