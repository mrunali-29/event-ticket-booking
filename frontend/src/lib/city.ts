/** Venues are written "Place, City"; without a comma the whole venue stands for itself. */
export const cityOf = (venue: string) => venue.split(',').at(-1)!.trim();
