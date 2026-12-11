import { useEffect, useState } from 'react';
import { BookOpen, Clock, CheckCircle2, RefreshCw, Code2, Layers } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../services/api';

const roleChoices = [
  'Data Analyst',
  'Python Developer',
  'Machine Learning Engineer',
  'Business Analyst',
];

/**
 * Learning Roadmap Page persisted in SQLite (/api/roadmap and /api/roadmap/generate).
 */
export default function LearningRoadmapPage() {
  const { setUser } = useAuth();
  const [weeks, setWeeks] = useState([]);
  const [selectedRole, setSelectedRole] = useState('Data Analyst');
  const [activeRole, setActiveRole] = useState('Data Analyst');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest('/api/roadmap')
      .then((res) => {
        setWeeks(res.weeks || []);
        if (res.targetRole) {
          setSelectedRole(res.targetRole);
          setActiveRole(res.targetRole);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleMilestone = async (milestoneId) => {
    try {
      const res = await apiRequest(`/api/roadmap/${milestoneId}/toggle`, {
        method: 'PATCH',
      });
      setWeeks(res.weeks || []);
    } catch {
      // Ignore transient toggle error
    }
  };

  const handleGenerateRoadmap = async () => {
    setGenerating(true);
    setNotice('');
    try {
      const res = await apiRequest('/api/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({ role: selectedRole }),
      });
      setWeeks(res.weeks || []);
      setActiveRole(res.targetRole);
      setUser((prev) => (prev ? { ...prev, targetRole: res.targetRole } : prev));
      setNotice(`Generated a tailored 4-week learning roadmap for ${res.targetRole}.`);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <p className="text-secondary">Loading your learning roadmap...</p>;
  }

  const allMilestones = weeks.flatMap((w) => w.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const completionPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Learning Roadmap</h1>
          <p className="page-header__subtitle">
            Structured 4-week study plan for <strong>{activeRole}</strong> with topics,
            exercises, and mini-projects.
          </p>
        </div>
        <Badge tone="purple">
          {completedCount} of {totalCount} Milestones Done ({completionPct}%)
        </Badge>
      </div>

      {notice && (
        <DemoBanner tone="success" title="Roadmap Updated">
          {notice}
        </DemoBanner>
      )}

      <Card
        title="Switch Target Career Roadmap"
        subtitle="Generate a tailored 4-week study plan for a different career path"
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 'var(--space-3)',
          }}
        >
          <div style={{ flex: '1 1 240px' }}>
            <label htmlFor="roadmap-role-select" className="visually-hidden">
              Target career for roadmap
            </label>
            <select
              id="roadmap-role-select"
              className="form-select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              {roleChoices.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <Button
            type="button"
            variant="primary"
            disabled={generating}
            onClick={handleGenerateRoadmap}
          >
            <RefreshCw size={16} aria-hidden="true" />
            {generating ? 'Generating...' : 'Generate Role Roadmap'}
          </Button>
        </div>
      </Card>

      <Card title="Overall Roadmap Completion" subtitle={`Target Role: ${activeRole}`}>
        <div className="stack-sm">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>Completed Milestones</span>
            <span>{completionPct}%</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill progress-fill--green"
              style={{ inlineSize: `${completionPct}%` }}
            />
          </div>
        </div>
      </Card>

      <div className="stack-md">
        {weeks.map((weekBlock) => {
          const weekDone = weekBlock.milestones.filter((m) => m.completed).length;
          const weekTotal = weekBlock.milestones.length;
          const allDone = weekDone === weekTotal;

          return (
            <Card
              key={weekBlock.week}
              title={`${weekBlock.week}: ${weekBlock.theme}`}
              subtitle={`Priority Skill: ${weekBlock.prioritySkill}`}
              action={
                <Badge tone={allDone ? 'green' : 'blue'}>
                  {weekDone}/{weekTotal} Completed
                </Badge>
              }
            >
              <div className="stack-sm">
                {weekBlock.milestones.map((milestone) => (
                  <label
                    key={milestone.id}
                    className={`roadmap-task ${milestone.completed ? 'is-completed' : ''}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <input
                        type="checkbox"
                        className="roadmap-task__check"
                        checked={milestone.completed}
                        onChange={() => toggleMilestone(milestone.id)}
                      />
                      <div className="stack-sm" style={{ gap: '0.35rem' }}>
                        <div
                          style={{
                            fontWeight: 600,
                            textDecoration: milestone.completed ? 'line-through' : 'none',
                            color: milestone.completed
                              ? 'var(--color-text-secondary)'
                              : 'var(--color-navy-900)',
                          }}
                        >
                          {milestone.title}
                        </div>

                        {milestone.topics && (
                          <div className="text-secondary" style={{ fontSize: '0.8125rem' }}>
                            <strong>Topics:</strong> {milestone.topics}
                          </div>
                        )}
                        {milestone.exercise && (
                          <div
                            className="text-secondary"
                            style={{
                              fontSize: '0.8125rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                            }}
                          >
                            <Code2 size={14} aria-hidden="true" />
                            <span>
                              <strong>Exercise:</strong> {milestone.exercise}
                            </span>
                          </div>
                        )}
                        {milestone.miniProject && (
                          <div
                            className="text-secondary"
                            style={{
                              fontSize: '0.8125rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                            }}
                          >
                            <Layers size={14} aria-hidden="true" />
                            <span>
                              <strong>Mini-Project:</strong> {milestone.miniProject}
                            </span>
                          </div>
                        )}

                        <div
                          className="text-muted"
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '1rem',
                            fontSize: '0.8125rem',
                            marginTop: '0.15rem',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <BookOpen size={14} aria-hidden="true" />
                            {milestone.resource}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Clock size={14} aria-hidden="true" />
                            {milestone.duration}
                          </span>
                        </div>
                      </div>
                    </div>

                    {milestone.completed && (
                      <Badge tone="green">
                        <CheckCircle2 size={12} aria-hidden="true" />
                        Done
                      </Badge>
                    )}
                  </label>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
