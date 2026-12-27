import { getCategoryMeta } from '../constants/categories';

export function CategoryIcon({ category, size = 16, boxSize = 36 }) {
  const meta = getCategoryMeta(category);
  const Icon = meta.icon;
  return (
    <span
      className="category-icon-sm"
      style={{
        width: boxSize,
        height: boxSize,
        backgroundColor: meta.bg,
        color: meta.color,
        borderRadius: boxSize >= 38 ? 11 : 9,
      }}
      aria-hidden="true"
    >
      <Icon size={size} strokeWidth={2.1} />
    </span>
  );
}

export function CategoryBadge({ category }) {
  const meta = getCategoryMeta(category);
  const Icon = meta.icon;
  return (
    <span
      className="badge"
      style={{
        backgroundColor: meta.bg,
        color: meta.text,
      }}
    >
      <Icon size={12} strokeWidth={2.2} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
