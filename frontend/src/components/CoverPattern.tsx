import { ReactNode } from 'react';
import type { Category } from '../api/types';

// Line art in white, drawn on a 400 x 140 canvas and cropped to fit.
const PATTERNS: Record<Category, { name: string; art: ReactNode }> = {
  CONCERT: {
    name: 'sound-waves',
    // Waves of different heights rippling across.
    art: [14, 26, 40, 26, 14].map((height, i) => {
      const y = 30 + i * 20;
      return (
        <path
          key={i}
          d={`M-40 ${y} q25 ${-height} 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`}
          fill="none"
          strokeWidth={i === 2 ? 3 : 1.5}
        />
      );
    }),
  },
  CONFERENCE: {
    name: 'network',
    // A faint grid with a few connected nodes.
    art: (
      <>
        <g strokeWidth="0.75" opacity="0.5">
          {Array.from({ length: 17 }, (_, i) => (
            <line key={`v${i}`} x1={i * 28 - 20} y1="-20" x2={i * 28 - 20} y2="160" />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`h${i}`} x1="-20" y1={i * 28 - 14} x2="420" y2={i * 28 - 14} />
          ))}
        </g>
        <path d="M36 98 L92 42 L176 70 L232 14 L316 70 L372 42 M176 70 L260 126 L316 70" fill="none" strokeWidth="1.5" />
        {[[36, 98], [92, 42], [176, 70], [232, 14], [316, 70], [372, 42], [260, 126]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="white" stroke="none" />
        ))}
      </>
    ),
  },
  SPORTS: {
    name: 'track',
    // A running track with its lanes, and a halfway line.
    art: (
      <g fill="none" strokeWidth="1.5">
        {[0, 1, 2, 3, 4].map((lane) => (
          <rect key={lane} x={20 + lane * 16} y={-18 + lane * 16} width={360 - lane * 32} height={176 - lane * 32} rx={88 - lane * 16} />
        ))}
        <line x1="200" y1="46" x2="200" y2="94" />
        <circle cx="200" cy="70" r="12" />
      </g>
    ),
  },
  THEATRE: {
    name: 'curtains',
    // Curtain folds drawn back from both sides under a scalloped pelmet.
    art: (
      <g fill="none" strokeWidth="1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <path d={`M${i * 26} -10 C ${i * 26 + 22} 50, ${i * 26 - 6} 90, ${i * 12 - 20} 160`} />
            <path d={`M${400 - i * 26} -10 C ${378 - i * 26} 50, ${406 - i * 26} 90, ${420 - i * 12} 160`} />
          </g>
        ))}
        <path d="M-10 4 q30 34 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" strokeWidth="2.5" />
      </g>
    ),
  },
};

/** Decorative SVG for a category cover. Shifts a little when a parent `group` is hovered. */
export function CoverPattern({ category }: { category: Category }) {
  const { name, art } = PATTERNS[category];
  return (
    <svg
      data-testid={`pattern-${name}`}
      aria-hidden="true"
      viewBox="0 0 400 140"
      preserveAspectRatio="xMidYMid slice"
      stroke="white"
      className="absolute inset-0 size-full opacity-30 transition-transform duration-700 ease-out group-hover:translate-x-2 group-hover:scale-110"
    >
      {art}
    </svg>
  );
}
