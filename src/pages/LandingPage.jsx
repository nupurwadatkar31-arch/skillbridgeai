import {
  Sparkles,
  FileSearch,
  Target,
  Briefcase,
  Map,
  TrendingUp,
  Bot,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Card from '../components/Card';
import Badge from '../components/Badge';

const features = [
  {
    icon: FileSearch,
    title: 'Smart Resume Analyzer',
    description:
      'Upload your PDF resume to extract technical skills and highlight missing keywords for target roles (coming in Phase 2).',
  },
  {
    icon: Target,
    title: 'Visual Skill Gap Analysis',
    description:
      'Compare your current abilities against industry role benchmarks with clear gap breakdowns and charts.',
  },
  {
    icon: Briefcase,
    title: 'Career Recommendations',
    description:
      'Discover best-fit entry-level tech and analytics roles tailored to your academic background and strengths.',
  },
  {
    icon: Map,
    title: 'Weekly Learning Roadmaps',
    description:
      'Follow structured week-by-week milestones, curated study resources, and priority skill checklists.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracker',
    description:
      'Monitor weekly study hours, completed competencies, and career readiness growth over time.',
  },
  {
    icon: Bot,
    title: 'AI Career Assistant',
    description:
      'Ask career questions and get structured next-step guidance on projects, skills, and interview prep.',
  },
];

const steps = [
  {
    number: '1',
    title: 'Create Your Student Profile',
    description: 'Add your degree, college, current skills, and career interests in under two minutes.',
  },
  {
    number: '2',
    title: 'Assess Skills & Upload Resume',
    description: 'Evaluate your strengths across Python, SQL, problem-solving, and communication.',
  },
  {
    number: '3',
    title: 'Spot Your Skill Gaps',
    description: 'Compare your skill profile against roles like Data Analyst or Python Developer.',
  },
  {
    number: '4',
    title: 'Follow Your Roadmap',
    description: 'Complete weekly learning goals, track progress, and build job-ready confidence.',
  },
];

const studentBenefits = [
  'Eliminates guesswork about what skills recruiters expect for entry-level roles.',
  'Turns scattered tutorials into a focused, week-by-week career roadmap.',
  'Helps final-year students and fresh graduates prepare stronger resumes and portfolios.',
  'Keeps every learning milestone, assessment, and career goal in one clean workspace.',
];

/**
 * Public landing page for SkillBridge AI.
 */
export default function LandingPage() {
  return (
    <div>
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <div className="hero-eyebrow">
                <Sparkles size={15} aria-hidden="true" />
                <span>Intelligent Skill Gap Analysis &amp; Career Guidance System</span>
              </div>

              <h1 className="hero-title">
                Bridge Your Skills. <span className="hero-accent">Build Your Future.</span>
              </h1>

              <p className="hero-description">
                SkillBridge AI helps students analyze their existing skills, identify missing
                competencies, evaluate resumes with AI, discover suitable career paths, and follow
                structured learning roadmaps.
              </p>

              <div className="hero-actions">
                <Button to="/register" variant="primary" size="lg">
                  Get Started Free
                  <ArrowRight size={18} aria-hidden="true" />
                </Button>
                <Button to="/dashboard" variant="outline" size="lg">
                  Open Student Workspace
                </Button>
              </div>

              <div className="hero-trust-row">
                <span className="hero-trust-item">
                  <GraduationCap size={16} aria-hidden="true" />
                  Built for Students &amp; Fresh Graduates
                </span>
                <span className="hero-trust-item">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Clear Roadmaps &amp; Progress Charts
                </span>
              </div>
            </div>

            {/* Product Preview Card */}
            <div className="hero-preview-card" aria-label="Sample dashboard preview">
              <div className="hero-preview-header">
                <div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                    Recommended Career Match
                  </div>
                  <strong style={{ fontSize: '1.125rem', color: 'var(--color-navy-900)' }}>
                    Data Analyst
                  </strong>
                </div>
                <Badge tone="green">76% Ready</Badge>
              </div>

              <div className="preview-metric-row">
                <div className="preview-metric-box">
                  <strong>6 / 8</strong>
                  <span>Core Skills Verified</span>
                </div>
                <div className="preview-metric-box">
                  <strong>Week 2</strong>
                  <span>Active Roadmap Plan</span>
                </div>
              </div>

              <div className="stack-sm">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                  }}
                >
                  <span>Overall Career Readiness</span>
                  <span>72%</span>
                </div>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ inlineSize: '72%' }} />
                </div>
              </div>

              <div className="tag-list">
                <span className="skill-chip skill-chip--matched">Python (78%)</span>
                <span className="skill-chip skill-chip--matched">SQL (72%)</span>
                <span className="skill-chip skill-chip--missing">Gap: Data Visualization</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="landing-section">
          <div className="container">
            <div className="section-heading-block">
              <span className="section-kicker">Platform Features</span>
              <h2>Everything you need to go from student to job-ready</h2>
              <p className="text-secondary">
                Focused career-tech tools designed to help you measure where you stand and plan
                what to learn next.
              </p>
            </div>

            <div className="grid-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title} interactive>
                    <div className="feature-icon-box" aria-hidden="true">
                      <Icon size={22} />
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.0625rem' }}>{feature.title}</h3>
                    <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
                      {feature.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="landing-section landing-section--muted">
          <div className="container">
            <div className="section-heading-block">
              <span className="section-kicker">How It Works</span>
              <h2>Four simple steps to close your skill gap</h2>
              <p className="text-secondary">
                Start with a quick profile, discover your highest-value gaps, and follow a guided
                study plan.
              </p>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}>
              {steps.map((step) => (
                <Card key={step.number}>
                  <div className="step-number">{step.number}</div>
                  <h3 style={{ margin: 0, fontSize: '1.0625rem' }}>{step.title}</h3>
                  <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
                    {step.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* About & Benefits Section */}
        <section id="about" className="landing-section">
          <div className="container stack-lg">
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div className="stack-md">
                <div>
                  <span className="section-kicker">About SkillBridge AI</span>
                  <h2 style={{ fontSize: 'clamp(1.5rem, 1.15rem + 1.4vw, 2.25rem)' }}>
                    Clear direction instead of random tutorials
                  </h2>
                </div>
                <p className="text-secondary" style={{ margin: 0 }}>
                  Most students spend months watching disconnected courses without knowing whether
                  they match real job descriptions. SkillBridge AI pairs structured skill-gap
                  analytics with Google Gemini AI so every project, assessment, and weekly milestone
                  moves you closer to your target career.
                </p>
                <div className="stack-sm">
                  {studentBenefits.map((benefit) => (
                    <div
                      key={benefit}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}
                    >
                      <CheckCircle2
                        size={18}
                        style={{ color: 'var(--color-success-600)', flexShrink: 0, marginTop: 3 }}
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Card
                title="SkillBridge AI Architecture"
                subtitle="React + Vite • Python Flask • SQLite • Google Gemini AI"
              >
                <div className="stack-sm">
                  <div className="activity-item">
                    <Badge tone="purple">AI Engine</Badge>
                    <div>
                      <strong>Google Gemini Integration</strong>
                      <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                        Backend-secured AI Career Assistant &amp; Resume Intelligence
                      </div>
                    </div>
                  </div>
                  <div className="activity-item">
                    <Badge tone="green">Full-Stack Core</Badge>
                    <div>
                      <strong>Python Flask + SQLite Workspace</strong>
                      <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                        Protected accounts, PDF parsing, graded assessments, skill gaps &amp;
                        roadmaps
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Bottom CTA */}
            <div className="cta-banner">
              <div>
                <h2>Ready to bridge your skills and build your future?</h2>
                <p>
                  Create your student account to analyze your resume, discover your best-fit
                  careers, and follow a personalized roadmap.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Button to="/register" variant="primary" size="lg">
                  Get Started
                </Button>
                <Button to="/login" variant="outline" size="lg">
                  Login
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
