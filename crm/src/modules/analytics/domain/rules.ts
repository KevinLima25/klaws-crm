export function isValidValueType(type: string): boolean {
  return ["numeric", "percentage", "currency", "duration", "json"].includes(type);
}

export function assertValidValueType(type: string): void {
  if (!isValidValueType(type)) {
    throw new Error("INVALID_VALUE_TYPE");
  }
}

export function isValidScopeType(type: string): boolean {
  return ["global", "employee", "department", "period"].includes(type);
}

export function assertValidScopeType(type: string): void {
  if (!isValidScopeType(type)) {
    throw new Error("INVALID_SCOPE_TYPE");
  }
}

export function calculatePeriodRange(period: string): { start: string; end: string } {
  const now = new Date();

  switch (period) {
    case "today": {
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      const end = new Date(start.getTime() + 86400000);
      return { start: start.toISOString(), end: end.toISOString() };
    }
    case "week": {
      const dayOfWeek = now.getUTCDay();
      const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - diff));
      const end = new Date(start.getTime() + 7 * 86400000);
      return { start: start.toISOString(), end: end.toISOString() };
    }
    case "month": {
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
      const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
      return { start: start.toISOString(), end: end.toISOString() };
    }
    default:
      throw new Error("INVALID_PERIOD");
  }
}
