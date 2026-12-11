import type { Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';

/** A small tag in the category's colour. */
export function CategoryBadge({ category }: { category: Category }) {
  const { label, icon: Icon, tag } = CATEGORY_STYLES[category];
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${tag}`}>
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
}
