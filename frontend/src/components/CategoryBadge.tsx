import type { Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';

/** A small, muted tag. */
export function CategoryBadge({ category }: { category: Category }) {
  const { label, icon: Icon } = CATEGORY_STYLES[category];
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-muted">
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
}
