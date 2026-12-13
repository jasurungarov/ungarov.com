import "server-only";
import { authenticationAvailable, isAdminUser } from "./auth-config";

export async function authenticatedUser() {
  if (!authenticationAvailable()) return null;
  const { auth } = await import("@clerk/nextjs/server");
  return (await auth()).userId;
}

export class AuthorizationError extends Error {
  constructor(readonly status: 401 | 403) {
    super(status === 401 ? "Authentication required" : "Access denied");
  }
}

export function assertAdminSession(userId: string | null) {
  if (!userId) throw new AuthorizationError(401);
  if (!isAdminUser(userId)) throw new AuthorizationError(403);
}

export async function authorize() {
  assertAdminSession(await authenticatedUser());
}
