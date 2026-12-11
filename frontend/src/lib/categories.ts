import { Drama, LayoutGrid, LucideIcon, Music, Presentation, Trophy } from 'lucide-react';
import type { Category } from '../api/types';

interface CategoryStyle {
  label: string;
  icon: LucideIcon;
}

/** Each category's name and icon, used everywhere the category appears. */
export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  CONCERT: { label: 'Concert', icon: Music },
  CONFERENCE: { label: 'Conference', icon: Presentation },
  SPORTS: { label: 'Sports', icon: Trophy },
  THEATRE: { label: 'Theatre', icon: Drama },
};

export const ALL_CATEGORIES_CHIP: CategoryStyle = { label: 'All', icon: LayoutGrid };
