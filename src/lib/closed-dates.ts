import { addCalendarDays } from "@/lib/suites";

/** A range of nights the property is closed. `start` and `end` are inclusive (YYYY-MM-DD). */
export type ClosedRange = {
  start: string;
  end: string;
  reason: string;
};

export type ClosedNight = {
  night: string;
  reason: string;
};

/**
 * Nights closed by hand in the code. The admin screen adds more from the
 * database, but these always apply — even before the table exists.
 */
export const CODE_CLOSED_RANGES: ClosedRange[] = [
  { start: "2026-12-22", end: "2026-12-23", reason: "Closed — not available" },
];

/** Code blocks plus database blocks. Each range appears once; the code block wins. */
export function withCodeClosedRanges(ranges: ClosedRange[]): ClosedRange[] {
  const merged: ClosedRange[] = [];
  const seen = new Set<string>();

  for (const range of [...CODE_CLOSED_RANGES, ...ranges]) {
    const key = `${range.start}|${range.end}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(range);
  }

  return merged;
}

export function closedRangeFor(night: string, ranges: ClosedRange[]): ClosedRange | null {
  return ranges.find((range) => night >= range.start && night <= range.end) ?? null;
}

/**
 * Returns the closed nights inside a stay. A stay occupies its check-in night
 * through its last night; the checkout morning is not a night.
 */
export function closedNightsForStay(
  checkIn: string,
  lastNight: string,
  ranges: ClosedRange[]
): ClosedNight[] {
  if (!checkIn || !lastNight || lastNight < checkIn || ranges.length === 0) return [];

  const closed: ClosedNight[] = [];
  let night = checkIn;
  for (let guard = 0; night <= lastNight && guard < 400; guard += 1) {
    const range = closedRangeFor(night, ranges);
    if (range) closed.push({ night, reason: range.reason });
    night = addCalendarDays(night, 1);
  }
  return closed;
}

export function formatClosedNight(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Guest-facing message, or null when the stay touches no closed night. */
export function closedStayMessage(closed: ClosedNight[]): string | null {
  if (closed.length === 0) return null;
  const days = closed.map((item) => formatClosedNight(item.night)).join(", ");
  return `We are closed on ${days}. Please choose other dates.`;
}
