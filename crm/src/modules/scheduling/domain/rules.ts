const BRAZIL_UTC_OFFSET = -3;

const MORNING_START_HOUR = 8;
const MORNING_END_HOUR = 11;
const MORNING_END_MINUTE = 30;
const AFTERNOON_START_HOUR = 13;
const AFTERNOON_START_MINUTE = 45;
const AFTERNOON_END_HOUR = 17;
const AFTERNOON_END_MINUTE = 30;
const SLOT_DURATION_MINUTES = 30;
const MAX_DAILY_APPOINTMENTS = 10;

function toBrazilHour(utcDate: Date): { hour: number; minute: number } {
  const local = new Date(utcDate.getTime() + BRAZIL_UTC_OFFSET * 3600000);
  return { hour: local.getUTCHours(), minute: local.getUTCMinutes() };
}

function isWeekday(utcDate: Date): boolean {
  const brt = new Date(utcDate.getTime() + BRAZIL_UTC_OFFSET * 3600000);
  const day = brt.getUTCDay();
  return day >= 1 && day <= 5;
}

function isMorning(hour: number, minute: number): boolean {
  const start = hour > MORNING_START_HOUR || (hour === MORNING_START_HOUR && minute >= 0);
  const end = hour < MORNING_END_HOUR || (hour === MORNING_END_HOUR && minute <= MORNING_END_MINUTE);
  return start && end;
}

function isAfternoon(hour: number, minute: number): boolean {
  const start = hour > AFTERNOON_START_HOUR || (hour === AFTERNOON_START_HOUR && minute >= AFTERNOON_START_MINUTE);
  const end = hour < AFTERNOON_END_HOUR || (hour === AFTERNOON_END_HOUR && minute <= AFTERNOON_END_MINUTE);
  return start && end;
}

export function assertValidAppointmentSlot(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);

  if (end <= start) throw new Error("APPOINTMENT_END_BEFORE_START");

  const diffMinutes = (end.getTime() - start.getTime()) / 60000;
  if (diffMinutes !== SLOT_DURATION_MINUTES) {
    throw new Error(`APPOINTMENT_INVALID_DURATION:${SLOT_DURATION_MINUTES}`);
  }

  if (!isWeekday(start)) {
    throw new Error("APPOINTMENT_WEEKEND_NOT_ALLOWED");
  }

  const { hour, minute } = toBrazilHour(start);

  if (!isMorning(hour, minute) && !isAfternoon(hour, minute)) {
    throw new Error("APPOINTMENT_OUTSIDE_BUSINESS_HOURS");
  }
}

export function assertDailyLimitNotExceeded(currentCount: number) {
  if (currentCount >= MAX_DAILY_APPOINTMENTS) {
    throw new Error("APPOINTMENT_DAILY_LIMIT_EXCEEDED");
  }
}

export function getNextBusinessDay(date: Date): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + 1);
  while (next.getUTCDay() === 0 || next.getUTCDay() === 6) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return next;
}

export function generateConflictSlots(date: string): string[] {
  const base = new Date(date);
  const slots: string[] = [];
  const brtMidnight = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()));
  for (let i = 0; i < 3; i++) {
    const slotBrt = new Date(brtMidnight.getTime() + (MORNING_START_HOUR + i * 0.5) * 3600000);
    const slotUtc = new Date(slotBrt.getTime() - BRAZIL_UTC_OFFSET * 3600000);
    slots.push(slotUtc.toISOString());
  }
  return slots;
}
