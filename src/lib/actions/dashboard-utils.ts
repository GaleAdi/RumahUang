// ============================================================
// Date Utilities
// Pure functions for date range calculations
// ============================================================

import { startOfMonth, endOfMonth, subDays } from "date-fns";
import type { DateRange } from "@/types";

export function getCurrentMonthRange(): DateRange {
  const now = new Date();
  return {
    from: startOfMonth(now),
    to: endOfMonth(now),
  };
}

export function getLastNDaysRange(days: number): DateRange {
  const today = new Date();
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  return {
    from: subDays(start, days - 1),
    to: today,
  };
}
