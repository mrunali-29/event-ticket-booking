import { Drama, LayoutGrid, LucideIcon, Music, Presentation, Trophy } from 'lucide-react';
import type { Category } from '../api/types';

interface CategoryStyle {
  label: string;
  icon: LucideIcon;
  /** What the people at such an event are called. */
  lineupTitle: string;
  /** Solid fill: covers, tiles and stripes. */
  fill: string;
  /** A tinted tag, readable in light and dark. */
  tag: string;
  /** The filter chip when selected. */
  chip: string;
  /** The icon in an unselected chip. */
  iconColour: string;
}

/** Each category's colour and icon, used everywhere the category appears. */
export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  CONCERT: {
    label: 'Concert',
    lineupTitle: 'Artists',
    icon: Music,
    fill: 'bg-concert',
    tag: 'bg-concert/10 text-orange-800 dark:bg-concert/20 dark:text-orange-300',
    chip: 'border-concert bg-concert text-white',
    iconColour: 'text-concert',
  },
  CONFERENCE: {
    label: 'Conference',
    lineupTitle: 'Speakers',
    icon: Presentation,
    fill: 'bg-conference',
    tag: 'bg-conference/10 text-blue-800 dark:bg-conference/25 dark:text-blue-300',
    chip: 'border-conference bg-conference text-white',
    iconColour: 'text-conference dark:text-blue-400',
  },
  SPORTS: {
    label: 'Sports',
    lineupTitle: 'Athletes',
    icon: Trophy,
    fill: 'bg-sports',
    tag: 'bg-sports/10 text-green-800 dark:bg-sports/20 dark:text-green-300',
    chip: 'border-sports bg-sports text-white',
    iconColour: 'text-sports',
  },
  THEATRE: {
    label: 'Theatre',
    lineupTitle: 'Cast',
    icon: Drama,
    fill: 'bg-theatre',
    tag: 'bg-theatre/10 text-rose-900 dark:bg-theatre/40 dark:text-rose-200',
    chip: 'border-theatre bg-theatre text-white',
    iconColour: 'text-theatre dark:text-rose-400',
  },
};

/** "All" is not a category, so it uses the app's accent. */
export const ALL_CATEGORIES_CHIP = {
  label: 'All',
  icon: LayoutGrid,
  chip: 'border-accent bg-accent text-white',
  iconColour: '',
};
