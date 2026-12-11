import { useEffect, useState } from 'react';
import { Clock, HelpCircle, PlayCircle, CheckCircle2, XCircle } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import DemoBanner from '../components/DemoBanner';
import { apiRequest } from '../services/api';

const categories = ['All', 'Technical', 'Data', 'Soft Skills', 'Aptitude'];

/**
 * Interactive Skill Assessment Page connected to Flask + SQLite (/api/assessments).
 */
export default function SkillAssessmentPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [assessments, setAssessments] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAssessments = () => {
    apiRequest('/api/assessments')
      .then((res) => setAssessments(res.assessments || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  const startAssessment = async (assessmentId) => {
    setQuizResult(null);
    setAnswers({});
    try {
      const res = await apiRequest(`/api/assessments/${assessmentId}`);
      setActiveQuiz(res.assessment);
    } catch {
      setActiveQuiz(null);
    }
  };

  const handleSubmitQuiz = async (event) => {
    event.preventDefault();
    if (!activeQuiz) return;

    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/assessments/${activeQuiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setQuizResult(res.result);
      loadAssessments();
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAssessments =
    selectedCategory === 'All'
      ? assessments
      : assessments.filter((item) => item.category === selectedCategory);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Skill Assessment</h1>
          <p className="page-header__subtitle">
            Complete interactive quizzes to measure and update your verified skill levels in SQLite.
          </p>
        </div>
        <Badge tone="green">Interactive Grading Live</Badge>
      </div>

      <Card
        title="Select Career Skill Category"
        subtitle="Filter available evaluations by competency area"
      >
        <div className="filter-pills" role="group" aria-label="Skill category filter">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-pill ${selectedCategory === category ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid-3">
        {filteredAssessments.map((assessment) => (
          <Card key={assessment.id} interactive>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <Badge tone="purple">{assessment.category}</Badge>
              {assessment.latestAttempt ? (
                <Badge tone="green">Last Score: {assessment.latestAttempt.score}%</Badge>
              ) : (
                <Badge tone="neutral">{assessment.difficulty}</Badge>
              )}
            </div>

            <h2 style={{ margin: 0, fontSize: '1.0625rem' }}>{assessment.title}</h2>
            <p className="text-secondary" style={{ margin: 0, fontSize: '0.875rem', flex: 1 }}>
              {assessment.description}
            </p>

            <div
              className="text-muted"
              style={{
                display: 'flex',
                gap: '1rem',
                fontSize: '0.8125rem',
                paddingBlockStart: '0.5rem',
                borderBlockStart: '1px solid var(--color-border)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={14} aria-hidden="true" />
                {assessment.duration}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <HelpCircle size={14} aria-hidden="true" />
                {assessment.questionCount} questions
              </span>
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={() => startAssessment(assessment.id)}
            >
              <PlayCircle size={16} aria-hidden="true" />
              {assessment.latestAttempt ? 'Retake Assessment' : 'Start Assessment'}
            </Button>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={Boolean(activeQuiz)}
        onClose={() => setActiveQuiz(null)}
        title={activeQuiz ? activeQuiz.title : 'Skill Assessment'}
      >
        {activeQuiz &&
          (quizResult ? (
            <div className="stack-md">
              <DemoBanner tone="success" title="Assessment Graded & Saved">
                Your <strong>{quizResult.skillName}</strong> skill score has been updated to{' '}
                <strong>{quizResult.score}%</strong> ({quizResult.level}) in SQLite.
              </DemoBanner>

              <div className="preview-metric-row">
                <div className="preview-metric-box">
                  <strong>{quizResult.score}%</strong>
                  <span>Final Score</span>
                </div>
                <div className="preview-metric-box">
                  <strong>
                    {quizResult.correctAnswers} / {quizResult.totalQuestions}
                  </strong>
                  <span>Correct Answers</span>
                </div>
              </div>

              {quizResult.review && (
                <div className="stack-sm">
                  <strong>Answer Review &amp; Explanations:</strong>
                  {quizResult.review.map((item, idx) => (
                    <div
                      key={item.questionId}
                      className="activity-item"
                      style={{ flexDirection: 'column', gap: '0.35rem' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        {item.isCorrect ? (
                          <CheckCircle2
                            size={16}
                            style={{ color: 'var(--color-success-600)', flexShrink: 0 }}
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            size={16}
                            style={{ color: 'var(--color-danger-600)', flexShrink: 0 }}
                            aria-hidden="true"
                          />
                        )}
                        <strong style={{ fontSize: '0.875rem' }}>
                          Q{idx + 1}: {item.prompt}
                        </strong>
                      </div>
                      <div className="text-secondary" style={{ fontSize: '0.8125rem' }}>
                        Your answer: <strong>{item.selectedOption}</strong>
                        {!item.isCorrect && (
                          <>
                            {' '}
                            • Correct: <strong>{item.correctOption}</strong>
                          </>
                        )}
                      </div>
                      {item.explanation && (
                        <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                          {item.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <Button to="/skill-gap" variant="outline" onClick={() => setActiveQuiz(null)}>
                  View Skill Gap
                </Button>
                <Button variant="primary" onClick={() => setActiveQuiz(null)}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitQuiz} className="stack-md">
              {activeQuiz.questions.map((question, qIndex) => (
                <fieldset
                  key={question.id}
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-4)',
                    margin: 0,
                  }}
                >
                  <legend style={{ fontWeight: 700, fontSize: '0.925rem', paddingInline: '0.25rem' }}>
                    {qIndex + 1}. {question.prompt}
                  </legend>
                  <div className="stack-sm" style={{ marginTop: '0.5rem' }}>
                    {question.options.map((opt, optIdx) => (
                      <label
                        key={opt}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                        }}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          checked={answers[question.id] === optIdx}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                          }
                          required
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <Button type="button" variant="outline" onClick={() => setActiveQuiz(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Grading...' : 'Submit Answers'}
                </Button>
              </div>
            </form>
          ))}
      </Modal>
    </div>
  );
}
