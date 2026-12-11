import { useEffect, useState } from 'react';
import { Briefcase, ArrowUpRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { apiRequest } from '../services/api';

/**
 * Career Recommendations Page ranked dynamically by skills, education,
 * interests, projects, and assessment results (/api/careers).
 */
export default function CareerRecommendationsPage() {
  const [careers, setCareers] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState(null);

  useEffect(() => {
    apiRequest('/api/careers')
      .then((res) => setCareers(res.careers || []))
      .catch(() => {});
  }, []);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Career Recommendations</h1>
          <p className="page-header__subtitle">
            Personalized career paths ranked using your skills, education, interests, projects, and
            assessments.
          </p>
        </div>
      </div>

      <div className="grid-2">
        {careers.map((career) => (
          <Card key={career.id} interactive>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div className="stat-card__icon stat-card__icon--purple" aria-hidden="true">
                  <Briefcase size={20} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.125rem' }}>{career.title}</h2>
                  <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                    {career.salaryRange}
                  </div>
                </div>
              </div>
              <Badge tone={career.matchPercentage >= 70 ? 'green' : 'blue'}>
                {career.matchPercentage}% Match
              </Badge>
            </div>

            <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
              {career.shortDescription}
            </p>

            {career.whySuitable && (
              <div className="activity-item" style={{ fontSize: '0.85rem' }}>
                <div>
                  <strong>Why it fits you: </strong>
                  <span className="text-secondary">{career.whySuitable}</span>
                </div>
              </div>
            )}

            <div>
              <div
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  marginBottom: '0.4rem',
                  color: 'var(--color-navy-800)',
                }}
              >
                Required Skills:
              </div>
              <div className="tag-list">
                {career.requiredSkills.map((skill) => {
                  const isMissing = (career.missingSkills || []).includes(skill.name);
                  return (
                    <span
                      key={skill.name}
                      className={`skill-chip ${
                        isMissing ? 'skill-chip--missing' : 'skill-chip--matched'
                      }`}
                    >
                      {skill.name}
                    </span>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '0.5rem',
                borderTop: '1px solid var(--color-border)',
              }}
            >
              <Badge tone="neutral">{career.demand}</Badge>
              <Button variant="primary" size="sm" onClick={() => setSelectedCareer(career)}>
                View Details &amp; Next Steps
                <ArrowUpRight size={15} aria-hidden="true" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={Boolean(selectedCareer)}
        onClose={() => setSelectedCareer(null)}
        title={selectedCareer ? selectedCareer.title : 'Career Details'}
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedCareer(null)}>
              Close
            </Button>
            <Button to="/skill-gap" variant="primary" onClick={() => setSelectedCareer(null)}>
              Analyze Skill Gap
            </Button>
          </>
        }
      >
        {selectedCareer && (
          <div className="stack-md">
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Badge tone="green">{selectedCareer.matchPercentage}% Profile Match</Badge>
              <Badge tone="blue">{selectedCareer.salaryRange}</Badge>
              <Badge tone="neutral">{selectedCareer.demand}</Badge>
            </div>

            <p className="text-secondary" style={{ margin: 0 }}>
              <strong>Why Suitable:</strong> {selectedCareer.whySuitable}
            </p>

            {selectedCareer.missingSkills?.length > 0 && (
              <div className="stack-sm">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <AlertTriangle size={16} style={{ color: 'var(--color-warning-600)' }} />
                  Missing / Below-Target Skills:
                </strong>
                <div className="tag-list">
                  {selectedCareer.missingSkills.map((skill) => (
                    <span key={skill} className="skill-chip skill-chip--missing">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="stack-sm">
              <strong>Suggested Next Steps:</strong>
              {(selectedCareer.nextSteps || [selectedCareer.focusNote]).map((step) => (
                <div key={step} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <CheckCircle2
                    size={16}
                    style={{ color: 'var(--color-purple-600)', flexShrink: 0, marginTop: 3 }}
                    aria-hidden="true"
                  />
                  <span style={{ fontSize: '0.9rem' }}>{step}</span>
                </div>
              ))}
            </div>

            <div className="stack-sm">
              <strong>Typical Responsibilities:</strong>
              {selectedCareer.responsibilities.map((item) => (
                <div key={item} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <CheckCircle2
                    size={16}
                    style={{ color: 'var(--color-success-600)', flexShrink: 0, marginTop: 3 }}
                    aria-hidden="true"
                  />
                  <span style={{ fontSize: '0.9rem' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
