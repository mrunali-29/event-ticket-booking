import { Drama, LayoutGrid, LucideIcon, Music, Presentation, Trophy } from 'lucide-react';
import type { Category } from '../api/types';

interface CategoryStyle {
  label: string;
  icon: LucideIcon;
  /** Card headers. */
  gradient: string;
  /** A tinted label. */
  badge: string;
  /** The filter chip when selected. */
  chip: string;
  /** The icon in an unselected chip. */
  accent: string;
}

/** Each category's icon and colour, used everywhere the category appears. */
export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  CONCERT: {
    label: 'Concert',
    icon: Music,
    gradient: 'from-pink-500 to-purple-600',
    badge: 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
    chip: 'bg-pink-600 border-pink-600 text-white',
    accent: 'text-pink-500',
  },
  CONFERENCE: {
    label: 'Conference',
    icon: Presentation,
    gradient: 'from-sky-500 to-indigo-600',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    chip: 'bg-sky-600 border-sky-600 text-white',
    accent: 'text-sky-500',
  },
  SPORTS: {
    label: 'Sports',
    icon: Trophy,
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    chip: 'bg-emerald-600 border-emerald-600 text-white',
    accent: 'text-emerald-500',
  },
  THEATRE: {
    label: 'Theatre',
    icon: Drama,
    gradient: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    chip: 'bg-amber-600 border-amber-600 text-white',
    accent: 'text-amber-500',
  },
};

export const ALL_CATEGORIES_CHIP = {
  label: 'All',
  icon: LayoutGrid,
  chip: 'bg-brand-600 border-brand-600 text-white',
  accent: 'text-brand-500',
};
