import { Logger } from "./logger.js";

export async function getUserClaims(user) {
  if (!user) return { role: "guest", plan: "free" };
  try {
    const tokenResult = await user.getIdTokenResult();
    const role = tokenResult.claims?.role || "student";
    const plan = tokenResult.claims?.plan || "free";
    return { role, plan };
  } catch (err) {
    Logger.error("auth", "Nie udało się odczytać uprawnień z tokenu", err);
    return { role: "student", plan: "free" };
  }
}

export function isAdminRole(role) {
  return role === "superadmin" || role === "admin";
}
