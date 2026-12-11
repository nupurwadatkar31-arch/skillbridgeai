/**
 * Reusable card container with optional header title, subtitle, and right-aligned action.
 */
export default function Card({
  title,
  subtitle,
  action,
  interactive = false,
  className = '',
  children,
}) {
  const classes = ['card', interactive ? 'card--interactive' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes}>
      {(title || subtitle || action) && (
        <header className="card__header">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
