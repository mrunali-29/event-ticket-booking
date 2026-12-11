import { CATEGORIES, Category, Event } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { countByCategory } from '../lib/highlights';
import { CoverPattern } from './CoverPattern';

interface Props {
  events: Event[];
  /** The category filtering the grid, or ''. */
  selected: string;
  onSelect: (category: Category) => void;
}

/** Four large coloured tiles; clicking one filters the grid below. */
export function CategoryTiles({ events, selected, onSelect }: Props) {
  const counts = countByCategory(events);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Browse by category</h2>
      <div role="group" aria-label="Browse by category" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CATEGORIES.map((category) => {
          const { label, icon: Icon, fill } = CATEGORY_STYLES[category];
          const count = counts[category];
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected === category}
              onClick={() => onSelect(category)}
              className={`group relative flex h-32 cursor-pointer flex-col justify-between overflow-hidden rounded-xl p-4 text-left text-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link aria-pressed:ring-4 aria-pressed:ring-ink ${fill}`}
            >
              <CoverPattern category={category} />
              <Icon className="relative size-8" strokeWidth={1.75} aria-hidden="true" />
              <span className="relative">
                <span className="block text-lg font-semibold">{label}</span>{' '}
                <span className="block text-sm text-white/90">
                  {count} {count === 1 ? 'event' : 'events'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
