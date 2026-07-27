import type { Role } from "../constants";
/** Returns whether a caller has one of the explicitly allowed roles. */
export function hasRole(role: Role, allowedRoles: readonly Role[]): boolean {
  return allowedRoles.includes(role);
}

