import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { Award, CheckCircle2, Clock, Flame } from 'lucide-react';
import Card from '../components/Card';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import { apiRequest } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Progress Tracker Page powered by Flask + SQLite (/api/progress).
 */
export default function ProgressTrackerPage() {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    apiRequest('/api/progress')
      .then((res) => setProgress(res))
      .catch(() => {});
  }, []);

  if (!progress) {
    return <p className="text-secondary">Loading progress metrics...</p>;
  }

  const lineData = {
    labels: progress.weeklyHours.map((item) => item.week),
    datasets: [
      {
        label: 'Completed Roadmap Hours',
        data: progress.weeklyHours.map((item) => item.hours),
        borderColor: '#5b46f6',
        backgroundColor: 'rgba(91, 70, 246, 0.14)',
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointBackgroundColor: '#5b46f6',
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        suggestedMax: 8,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  const doughnutData = {
    labels: ['Skills >= 70%', 'Target Role Gaps'],
    datasets: [
      {
        data: [
          Math.max(progress.completedSkills.length, 0),
          Math.max(progress.pendingSkills.length, 0),
        ],
        backgroundColor: ['#059669', '#e2e8f0'],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Progress Tracker</h1>
          <p className="page-header__subtitle">
            Live summary of verified skills, remaining gaps, and completed roadmap hours.
          </p>
        </div>
      </div>

      <div className="grid-stats">
        <StatCard
          label="Strong Skills (>=70%)"
          value={progress.completedSkills.length}
          meta="Ready for target roles"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Pending Skill Gaps"
          value={progress.pendingSkills.length}
          meta="Remaining for target role"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Completed Study Hours"
          value={`${progress.totalCompletedHours} hrs`}
          meta="From checked roadmap tasks"
          icon={Flame}
          tone="purple"
        />
        <StatCard
          label="Achievements Earned"
          value={progress.achievements.length}
          meta="Unlocked from SQLite activity"
          icon={Award}
          tone="blue"
        />
      </div>

      <div className="grid-dashboard">
        <Card
          title="Weekly Roadmap Hours"
          subtitle="Completed study hours grouped by roadmap week"
        >
          <div className="chart-wrapper">
            <Line data={lineData} options={lineOptions} />
          </div>
        </Card>

        <Card title="Skill Readiness Split" subtitle="Strong skills vs. open target gaps">
          <div className="chart-wrapper">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="Strong &amp; Completed Skills" subtitle="Skills scoring 70% or higher">
          <div className="stack-sm">
            {progress.completedSkills.map((skill) => (
              <div key={skill.name} className="activity-item">
                <CheckCircle2
                  size={18}
                  style={{ color: 'var(--color-success-600)', flexShrink: 0, marginTop: 2 }}
                  aria-hidden="true"
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong>{skill.name}</strong>
                    <Badge tone="green">
                      {skill.score}% • {skill.badge}
                    </Badge>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                    Source: {skill.source}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Pending Target Gap Skills" subtitle="Focus areas for your next study block">
          <div className="stack-sm">
            {progress.pendingSkills.length > 0 ? (
              progress.pendingSkills.map((skill) => (
                <div key={skill.name} className="activity-item">
                  <Clock
                    size={18}
                    style={{ color: 'var(--color-warning-600)', flexShrink: 0, marginTop: 2 }}
                    aria-hidden="true"
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <strong>{skill.name}</strong>
                      <Badge tone={skill.priority === 'High' ? 'amber' : 'neutral'}>
                        {skill.priority} Priority
                      </Badge>
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                      Current: {skill.current}% • Target: {skill.target}%
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-secondary">You have closed all core skill gaps for your target role!</p>
            )}
          </div>
        </Card>
      </div>

      <Card title="Recent Achievements" subtitle="Unlocked from your saved progress">
        <div className="grid-3">
          {progress.achievements.map((ach) => (
            <div
              key={ach.id}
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
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.5rem',
                }}
              >
                <Award size={18} style={{ color: 'var(--color-purple-600)' }} aria-hidden="true" />
                <strong>{ach.title}</strong>
              </div>
              <p className="text-secondary" style={{ margin: '0 0 0.5rem', fontSize: '0.875rem' }}>
                {ach.detail}
              </p>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                {ach.date}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
