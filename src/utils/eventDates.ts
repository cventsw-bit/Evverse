import { EventItem } from '../types';

export const TODAY_ISO = '2026-12-03';
export const END_OF_THIS_WEEK_ISO = '2026-12-06';

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

export function formatIsoDate(year: number, monthZeroBased: number, day: number): string {
  const m = String(monthZeroBased + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function parseDateLabelToIso(dateLabel: string): string {
  const trimmed = dateLabel.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const match = trimmed.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})\b/i);
  if (match) {
    const monthKey = match[1].slice(0, 3).toLowerCase();
    const monthIdx = MONTH_MAP[monthKey];
    const day = Number(match[2]);
    if (monthIdx !== undefined && day >= 1 && day <= 31) {
      // App anchor is December 2026; early-year months default to 2027.
      const year = monthIdx === 11 ? 2026 : 2027;
      return formatIsoDate(year, monthIdx, day);
    }
  }

  return '2026-12-18';
}

export function getEventDateIso(ev: Pick<EventItem, 'dateIso' | 'dateLabel'>): string {
  return ev.dateIso || parseDateLabelToIso(ev.dateLabel);
}

export function formatFriendlyIsoDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function isBeyondThisWeek(iso: string): boolean {
  return iso > END_OF_THIS_WEEK_ISO;
}

export function isThisWeek(iso: string): boolean {
  return iso >= TODAY_ISO && iso <= END_OF_THIS_WEEK_ISO;
}
