import { NextResponse } from "next/server";
import { getClosedRanges } from "@/lib/closed-dates-server";
import { getBookableSuiteIds } from "@/lib/suite-availability";

export async function GET() {
  const [availability, closedRanges] = await Promise.all([
    getBookableSuiteIds(),
    getClosedRanges(),
  ]);

  return NextResponse.json({
    availability,
    both: availability["unit-a"] && availability["unit-b"],
    closedRanges,
  });
}
