const DAY = 24 * 60 * 60 * 1000;

export const inDays = (days: number) => new Date(Date.now() + days * DAY).toISOString();

export function anEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: 'e1',
    eventCode: 'CON-1',
    name: 'Arijit Live',
    venue: 'DY Patil Stadium, Mumbai',
    category: 'CONCERT',
    dateTime: inDays(30),
    ticketPrice: 150000,
    seatsAvailable: 42,
    totalSeats: 100,
    createdAt: inDays(-1),
    ...overrides,
  };
}
