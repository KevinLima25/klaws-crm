import type { AppointmentStatus } from "../types";

export interface AppointmentRepository {
  create(input: {
    customerId: string | null;
    appointmentTypeId: string;
    startsAt: string;
    endsAt: string;
    createdByEmployeeId: string | null;
  }): Promise<{ appointmentId: string }>;

  getById(id: string): Promise<unknown | null>;

  listByDate(date: string): Promise<unknown[]>;

  updateStatus(input: {
    appointmentId: string;
    status: AppointmentStatus;
    actorEmployeeId: string;
    reason?: string;
  }): Promise<void>;

  countByDate(date: string): Promise<number>;
}

export interface CalendarPort {
  createEvent(input: {
    summary: string;
    start: string;
    end: string;
  }): Promise<{ eventId: string }>;

  deleteEvent(eventId: string): Promise<void>;
}
