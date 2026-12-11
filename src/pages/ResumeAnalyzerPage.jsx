import { useEffect, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import DemoBanner from '../components/DemoBanner';
import { apiRequest } from '../services/api';

/**
 * AI Resume Analyzer Page connected to Flask PDF parser + Gemini AI feedback.
 */
export default function ResumeAnalyzerPage() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState('Data Analyst');
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileError, setFileError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    apiRequest('/api/resume/history')
      .then((res) => {
        setHistory(res.history || []);
        if (res.history?.length) {
          setAnalysisResult(res.history[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleFileValidation = (file) => {
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setFileError('Please select a valid PDF file (.pdf).');
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFileError('File exceeds the 5 MB size limit. Please upload a smaller PDF.');
      setSelectedFile(null);
      return;
    }

    setFileError('');
    setSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    handleFileValidation(event.dataTransfer.files?.[0]);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzeClick = async () => {
    if (!selectedFile) {
      setFileError('Select or drop a PDF resume before clicking Analyze Resume.');
      return;
    }

    setAnalyzing(true);
    setFileError('');

    try {
      const formData = new FormData();
      formData.append('resume', selectedFile);
      formData.append('targetRole', targetRole);

      const res = await apiRequest('/api/resume/analyze', {
        method: 'POST',
        body: formData,
      });

      setAnalysisResult(res.analysis);
      setHistory((prev) => [res.analysis, ...prev.slice(0, 4)]);
    } catch (err) {
      setFileError(err.message || 'Resume analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const details = analysisResult?.details || {};

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">AI Resume Analyzer</h1>
          <p className="page-header__subtitle">
            Upload your PDF resume to extract education, skills, projects, strengths, and
            improvement suggestions.
          </p>
        </div>
        <Badge tone="green">PDF Extraction + AI Feedback</Badge>
      </div>

      <div className="grid-2">
        <Card
          title="Upload Resume (PDF)"
          subtitle="Select a target role and upload your PDF (max 5 MB)"
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="resume-role" className="form-label">
              Target Role Benchmark
            </label>
            <select
              id="resume-role"
              className="form-select"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            >
              <option value="Data Analyst">Data Analyst</option>
              <option value="Python Developer">Python Developer</option>
              <option value="Machine Learning Engineer">Machine Learning Engineer</option>
              <option value="Business Analyst">Business Analyst</option>
            </select>
          </div>

          <div
            className={`dropzone ${isDragOver ? 'is-dragover' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload PDF resume"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <div className="dropzone__icon" aria-hidden="true">
              <UploadCloud size={26} />
            </div>
            <div>
              <strong>Click to browse or drag &amp; drop your PDF here</strong>
              <p className="text-muted" style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
                Supported format: Text-based PDF (max 5 MB)
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="visually-hidden"
              onChange={(e) => handleFileValidation(e.target.files?.[0])}
            />
          </div>

          {fileError && (
            <DemoBanner tone="warning" title="Upload Issue">
              {fileError}
            </DemoBanner>
          )}

          {selectedFile && (
            <div className="selected-file-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                <FileText size={20} style={{ color: 'var(--color-purple-600)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {selectedFile.name}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                    {formatFileSize(selectedFile.size)} • Ready to analyze
                  </div>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSelectedFile}
                aria-label="Remove selected file"
              >
                <Trash2 size={16} />
              </Button>
            </div>
          )}

          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            disabled={analyzing}
            onClick={handleAnalyzeClick}
          >
            <Sparkles size={18} aria-hidden="true" />
            {analyzing ? 'Analyzing Resume...' : 'Analyze Resume'}
          </Button>
        </Card>

        <Card
          title="Analysis Results"
          subtitle={
            details.aiMode === 'gemini-ai'
              ? 'Powered by Google Gemini AI + PDF extraction'
              : 'PDF skill extraction + structured heuristic evaluation'
          }
          action={
            analysisResult && (
              <Badge tone={analysisResult.matchScore >= 70 ? 'green' : 'amber'}>
                {analysisResult.matchScore}% Role Match
              </Badge>
            )
          }
        >
          {analysisResult ? (
            <div className="stack-md">
              {details.aiNotice && (
                <DemoBanner tone="info" title="AI Feedback Note">
                  {details.aiNotice}
                </DemoBanner>
              )}

              <div className="preview-metric-row">
                <div className="preview-metric-box">
                  <strong>{analysisResult.extractedSkills.length}</strong>
                  <span>Skills Found in PDF</span>
                </div>
                <div className="preview-metric-box">
                  <strong>{analysisResult.wordCount}</strong>
                  <span>Words Scanned ({analysisResult.pageCount} pg)</span>
                </div>
              </div>

              <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
                {analysisResult.summary}
              </p>

              <div className="stack-sm">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--color-success-600)' }} />
                  Extracted Skills
                </strong>
                <div className="tag-list">
                  {analysisResult.extractedSkills.length > 0 ? (
                    analysisResult.extractedSkills.map((skill) => (
                      <span key={skill} className="skill-chip skill-chip--matched">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted">No catalog skills detected in text.</span>
                  )}
                </div>
              </div>

              <div className="stack-sm">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <AlertTriangle size={16} style={{ color: 'var(--color-warning-600)' }} />
                  Missing for {analysisResult.targetRole}
                </strong>
                <div className="tag-list">
                  {analysisResult.missingSkills.length > 0 ? (
                    analysisResult.missingSkills.map((skill) => (
                      <span key={skill} className="skill-chip skill-chip--missing">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <Badge tone="green">All core role skills found!</Badge>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                flex: 1,
                display: 'grid',
                placeItems: 'center',
                textAlign: 'center',
                padding: 'var(--space-10) var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg-page)',
                border: '1px dashed var(--color-border-strong)',
              }}
            >
              <div className="stack-sm" style={{ maxWidth: '36ch', alignItems: 'center' }}>
                <div className="stat-card__icon stat-card__icon--blue" aria-hidden="true">
                  <FileText size={22} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>No resume analyzed yet</h3>
                <p className="text-secondary" style={{ margin: 0, fontSize: '0.875rem' }}>
                  Select a PDF resume and click <strong>Analyze Resume</strong> to extract skills,
                  strengths, and improvement tips.
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Detailed Structured Sections & AI Feedback */}
      {analysisResult && details.strengths && (
        <div className="grid-2">
          <Card title="Extracted Resume Profile" subtitle="Education, Experience &amp; Projects">
            <div className="stack-sm" style={{ fontSize: '0.9rem' }}>
              <div>
                <strong>Education:</strong>
                <p className="text-secondary" style={{ margin: '0.25rem 0 0' }}>
                  {details.education}
                </p>
              </div>
              <div>
                <strong>Experience Highlights:</strong>
                <ul className="text-secondary" style={{ margin: '0.25rem 0 0', paddingInlineStart: '1.25rem' }}>
                  {(details.experience || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong>Projects Identified:</strong>
                <ul className="text-secondary" style={{ margin: '0.25rem 0 0', paddingInlineStart: '1.25rem' }}>
                  {(details.projects || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          <Card title="Strengths, Weaknesses &amp; Career Feedback">
            <div className="stack-sm" style={{ fontSize: '0.9rem' }}>
              <div>
                <strong style={{ color: 'var(--color-success-600)' }}>Strengths:</strong>
                <ul className="text-secondary" style={{ margin: '0.25rem 0 0', paddingInlineStart: '1.25rem' }}>
                  {(details.strengths || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong style={{ color: 'var(--color-warning-600)' }}>Areas to Improve:</strong>
                <ul className="text-secondary" style={{ margin: '0.25rem 0 0', paddingInlineStart: '1.25rem' }}>
                  {(details.weaknesses || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Lightbulb size={15} style={{ color: 'var(--color-purple-600)' }} />
                  Actionable Suggestions:
                </strong>
                <ul className="text-secondary" style={{ margin: '0.25rem 0 0', paddingInlineStart: '1.25rem' }}>
                  {(details.suggestions || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              {details.careerSuitability && (
                <div className="activity-item" style={{ flexDirection: 'column', gap: '0.25rem' }}>
                  <strong>Career Suitability: {details.careerSuitability}</strong>
                  <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
                    {details.aiFeedback}
                  </span>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {history.length > 1 && (
        <Card title="Recent Resume Scans" subtitle="Saved in SQLite">
          <div className="stack-sm">
            {history.map((item, idx) => (
              <div
                key={`${item.filename}-${idx}`}
                className="activity-item"
                style={{ cursor: 'pointer' }}
                onClick={() => setAnalysisResult(item)}
              >
                <FileText size={18} style={{ color: 'var(--color-purple-600)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <strong>{item.filename}</strong>
                  <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                    {item.targetRole} • {item.matchScore}% match • {item.extractedSkills.length}{' '}
                    skills extracted
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
