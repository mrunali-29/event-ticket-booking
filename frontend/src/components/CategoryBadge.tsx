import type { Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';

export function CategoryBadge({ category }: { category: Category }) {
  const { label, icon: Icon, badge } = CATEGORY_STYLES[category];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${badge}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
