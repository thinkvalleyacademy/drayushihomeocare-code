/** Appointment status rules (LLD section 5.2). */
export const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"] as const;
export type AppointmentStatus = (typeof STATUSES)[number];

const TRANSITIONS: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled", "no_show"],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const canTransition = (from: AppointmentStatus, to: AppointmentStatus): boolean =>
  TRANSITIONS[from].includes(to);

/** Statuses that hold a slot (must match the partial unique index in 0001_init.sql). */
export const ACTIVE_STATUSES: readonly AppointmentStatus[] = ["pending", "confirmed"];
