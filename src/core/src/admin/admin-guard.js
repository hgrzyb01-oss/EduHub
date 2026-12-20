import { getUserClaims, isAdminRole } from "../core/auth.js";
import { Logger } from "../core/logger.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

export async function verifyAdminAccess(user) {
  if (!user) {
    return { allowed: false, role: "guest" };
  }
  const { role, plan } = await getUserClaims(user);
  const allowed = isAdminRole(role);
  if (!allowed) {
    Logger.warn("admin", "Odmowa dostępu do panelu SuperAdmin", { uid: user.uid, role });
  }
  return { allowed, role, plan };
}

export async function logAdminAction(db, user, action, target, details = {}) {
  if (!db || !user) return;
  try {
    await addDoc(collection(db, "audit_logs"), {
      actorUid: user.uid,
      actorEmail: user.email || "",
      action,
      target,
      details,
      createdAt: serverTimestamp()
    });
    Logger.info("audit", `${action} -> ${target}`, details);
  } catch (err) {
    Logger.error("audit", "Nie udało się zapisać logu administracyjnego", err);
  }
}
