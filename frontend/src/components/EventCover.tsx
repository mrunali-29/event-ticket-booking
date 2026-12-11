import { ReactNode } from 'react';
import type { Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { CoverPattern } from './CoverPattern';

interface Props {
  category: Category;
  className?: string;
  iconClass?: string;
  /** Labels or ribbons laid over the cover. */
  children?: ReactNode;
}

/** A block of the category's colour with its pattern and a large white icon. */
export function EventCover({ category, className = '', iconClass = 'size-14', children }: Props) {
  const { fill, icon: Icon } = CATEGORY_STYLES[category];
  return (
    <div data-testid="event-cover" data-category={category} className={`relative flex items-center justify-center overflow-hidden ${fill} ${className}`}>
      <CoverPattern category={category} />
      <Icon className={`relative text-white drop-shadow-sm ${iconClass}`} strokeWidth={1.5} aria-hidden="true" />
      {children}
    </div>
  );
}
