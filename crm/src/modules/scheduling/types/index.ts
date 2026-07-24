export const appointmentStatuses = [
  "scheduled","confirmed","in_progress","completed","cancelled","no_show",
] as const;

export type AppointmentStatus = (typeof appointmentStatuses)[number];

export const WEEKDAYS = ["sun","mon","tue","wed","thu","fri","sat"] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export interface AppointmentSummary {
  id: string;
  customerId: string | null;
  appointmentTypeId: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  googleEventId: string | null;
}

export interface AvailabilitySlot {
  date: string;
  start: string;
  end: string;
  available: boolean;
}
