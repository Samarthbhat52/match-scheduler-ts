type Schedule = [Date, Date][];

/**
 * Finds the insertion point for a start time in a sorted schedule
 * to maintain sorted order. Equivalent to Python's bisect_left.
 */
function findInsertionPoint(schedule: Schedule, startTime: Date): number {
  let low = 0;
  let high = schedule.length;
  const startTimeMs = startTime.getTime();

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (schedule[mid][0].getTime() < startTimeMs) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

/**
 * Checks if a time slot is free in a given schedule.
 */
export function isSlotFree(
  schedule: Schedule,
  start: Date,
  end: Date,
): boolean {
  if (schedule.length === 0) {
    return true;
  }

  const idx = findInsertionPoint(schedule, start);

  // Check for overlap with the previous event
  if (idx > 0 && start.getTime() < schedule[idx - 1][1].getTime()) {
    return false;
  }

  // Check for overlap with the next event
  if (idx < schedule.length && end.getTime() > schedule[idx][0].getTime()) {
    return false;
  }

  return true;
}

/**
 * Inserts a slot into a schedule while maintaining sorted order.
 * Equivalent to Python's bisect.insort.
 */
export function insertSorted(schedule: Schedule, slot: [Date, Date]): void {
  const idx = findInsertionPoint(schedule, slot[0]);
  schedule.splice(idx, 0, slot);
}
