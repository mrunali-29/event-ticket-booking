import type { Category } from '../api/types';

/** The API stores money as whole paise: 150000 -> "₹1,500". */
export function formatPrice(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export const rupeesToPaise = (rupees: string) => Math.round(Number(rupees) * 100);

/** In the viewer's own time zone. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export const categoryLabel = (category: Category) => category[0] + category.slice(1).toLowerCase();
