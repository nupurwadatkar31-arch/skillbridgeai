import { Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

/**
 * Honest Phase 1 banner indicating frontend-only demonstration or upcoming backend features.
 */
export default function DemoBanner({ title, children, tone = 'info' }) {
  const Icon =
    tone === 'warning' ? AlertTriangle : tone === 'success' ? CheckCircle2 : Info;

  const toneClass =
    tone === 'warning'
      ? 'demo-banner--warning'
      : tone === 'success'
      ? 'demo-banner--success'
      : '';

  return (
    <div className={`demo-banner ${toneClass}`.trim()} role="status">
      <Icon size={18} className="demo-banner__icon" aria-hidden="true" />
      <div>
        {title && <strong>{title}: </strong>}
        <span>{children}</span>
      </div>
    </div>
  );
}
