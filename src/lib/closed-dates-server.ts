import { withCodeClosedRanges, type ClosedRange } from "@/lib/closed-dates";
import type { ClosedDate } from "@/lib/supabase/types";
import { createClient } from "@/lib/supabase/server";

export function toClosedRanges(
  rows: Pick<ClosedDate, "start_date" | "end_date" | "reason">[] | null
): ClosedRange[] {
  return (rows ?? []).map((row) => ({
    start: row.start_date,
    end: row.end_date,
    reason: row.reason || "Closed for bookings",
  }));
}

/** Guest-facing blocked dates. Code blocks always apply; database blocks are added when readable. */
export async function getClosedRanges(): Promise<ClosedRange[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("closed_dates").select("start_date, end_date, reason");
    return withCodeClosedRanges(toClosedRanges(data));
  } catch {
    return withCodeClosedRanges([]);
  }
}
