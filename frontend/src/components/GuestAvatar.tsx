import type { Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { initials } from '../lib/guests';

/** A round avatar with the guest's initials, in the category's colour. */
export function GuestAvatar({ name, category, className = 'size-8 text-xs' }: { name: string; category: Category; className?: string }) {
  return (
    <span
      data-testid="guest-avatar"
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${CATEGORY_STYLES[category].fill} ${className}`}
    >
      {initials(name)}
    </span>
  );
}
