/** Roles recognized by the iManabu authorization model. */
export const ROLES = {
  Guest: "guest",
  Student: "student",
  Teacher: "teacher",
  Administrator: "administrator",
} as const;

/** A role recognized by the iManabu authorization model. */
export type Role = (typeof ROLES)[keyof typeof ROLES];

