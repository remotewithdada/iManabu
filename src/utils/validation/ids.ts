import type { ValidationResult } from "../../types";

const ULID_PART = "[0-9A-HJKMNP-TV-Z]{26}";

/** Validates an iManabu entity ID against a required prefix and ULID body. */
export function validateEntityId(value: unknown, prefix: string): ValidationResult {
  const valid = typeof value === "string" && new RegExp(`^${prefix}_${ULID_PART}$`, "i").test(value);
  return { valid, errors: valid ? [] : [`Expected a valid ${prefix}_ identifier.`] };
}

/** Validates a Student ID. */
export const validateStudentId = (value: unknown): ValidationResult => validateEntityId(value, "stu");
/** Validates a Teacher ID. */
export const validateTeacherId = (value: unknown): ValidationResult => validateEntityId(value, "tch");
/** Validates a Lesson ID. */
export const validateLessonId = (value: unknown): ValidationResult => validateEntityId(value, "les");
/** Validates a Class Session ID. */
export const validateSessionId = (value: unknown): ValidationResult => validateEntityId(value, "ses");
/** Validates an Enrollment ID. */
export const validateEnrollmentId = (value: unknown): ValidationResult => validateEntityId(value, "enr");

