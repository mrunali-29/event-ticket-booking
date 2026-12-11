import { CATEGORIES } from '../api/types';
import { ALL_CATEGORIES_CHIP, CATEGORY_STYLES } from '../lib/categories';

/** One chip per category plus "All"; `value` is '' for All. */
export function CategoryChips({ value, onChange }: { value: string; onChange: (category: string) => void }) {
  const chips = [
    { key: '', ...ALL_CATEGORIES_CHIP },
    ...CATEGORIES.map((key) => ({ key: key as string, ...CATEGORY_STYLES[key] })),
  ];

  return (
    <div role="group" aria-label="Category" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
      {chips.map(({ key, label, icon: Icon, chip, accent }) => {
        const selected = value === key;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(key)}
            className={`btn shrink-0 rounded-full border ${selected ? `${chip} shadow-md` : 'border-line bg-surface hover:-translate-y-0.5 hover:shadow-sm'}`}
          >
            <Icon className={`size-4 ${selected ? '' : accent}`} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
