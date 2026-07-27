import type { ValidationResult } from "../../types";

/** Validates a practical normalized email address without claiming full RFC conformance. */
export function validateEmail(value: unknown): ValidationResult {
  const valid = typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
  return { valid, errors: valid ? [] : ["Enter a valid email address."] };
}

/** Validates an E.164 phone number. */
export function validatePhone(value: unknown): ValidationResult {
  const valid = typeof value === "string" && /^\+[1-9]\d{7,14}$/.test(value);
  return { valid, errors: valid ? [] : ["Enter a valid E.164 phone number."] };
}

/** Validates an ISO calendar date or ISO date-time string. */
export function validateDate(value: unknown): ValidationResult {
  const valid = typeof value === "string" && /^\d{4}-\d{2}-\d{2}(?:T.*Z)?$/.test(value) && !Number.isNaN(Date.parse(value));
  return { valid, errors: valid ? [] : ["Enter a valid ISO date."] };
}

/** Validates that a value is a non-empty string after trimming. */
export function validateRequiredString(value: unknown): ValidationResult {
  const valid = typeof value === "string" && value.trim().length > 0;
  return { valid, errors: valid ? [] : ["This value is required."] };
}

/** Validates a string length against inclusive limits. */
export function validateLength(value: unknown, minimum: number, maximum: number): ValidationResult {
  const valid = typeof value === "string" && value.length >= minimum && value.length <= maximum;
  return { valid, errors: valid ? [] : [`Use between ${minimum} and ${maximum} characters.`] };
}

