type Schedule = [Date, Date][];

function findInsertionPoint(schedule: Schedule, startTime: Date): number {
  let low = 0;
  let high = schedule.length;
  const startTimeMs = startTime.getTime();

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const midStartTime =
      schedule[mid]?.[0]?.getTime() ?? Number.MAX_SAFE_INTEGER;

    if (midStartTime < startTimeMs) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

export function isSlotFree(
  schedule: Schedule,
  start: Date,
  end: Date
): boolean {
  if (schedule.length === 0) {
    return true;
  }

  const idx = findInsertionPoint(schedule, start);

  // Check for overlap with the previous event
  if (idx > 0 && start.getTime() < (schedule[idx - 1]?.[1]?.getTime() ?? 0)) {
    return false;
  }

  // Check for overlap with the next event
  if (
    idx < schedule.length &&
    end.getTime() > (schedule[idx]?.[0]?.getTime() ?? Number.MAX_SAFE_INTEGER)
  ) {
    return false;
  }

  return true;
}

export function insertSorted(schedule: Schedule, slot: [Date, Date]): void {
  const idx = findInsertionPoint(schedule, slot[0]);
  schedule.splice(idx, 0, slot);
}
