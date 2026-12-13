// Test-only SDK boundary. No environment-based identity override in the app.
export async function auth() {
  return { userId: "unit-non-owner" };
}
