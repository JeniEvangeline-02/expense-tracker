export function EmptyState({ icon: Icon, title, description, actions, compact = false }) {
  return (
    <div className={`empty-state${compact ? ' compact' : ''}`}>
      {Icon && (
        <div className="empty-icon" aria-hidden="true">
          <Icon size={24} strokeWidth={1.8} />
        </div>
      )}
      <h3 className="empty-title">{title}</h3>
      {description && <p className="empty-text">{description}</p>}
      {actions && <div className="empty-actions">{actions}</div>}
    </div>
  );
}
