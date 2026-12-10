import { authConfig } from "../../config/auth";
import type { AuthSession, AuthState, AuthUser, SignedIn } from "./model";

export const authStorageKey = "kaia-auth";
export type AuthStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const demoAccounts = [
  { id: "demo-existing", phone: "09000000001", alias: "همراه آزمایشی کایا", registered: true },
  { id: "demo-registration", phone: "09000000002", alias: "عضو آزمایشی کایا", registered: false },
] as const;

export type DemoAccount = (typeof demoAccounts)[number];

export function userFor(account: DemoAccount): AuthUser {
  return { id: account.id, displayName: account.alias, maskedPhone: `${account.phone.slice(0, 4)} ••• ••${account.phone.slice(-2)}`, isMock: true };
}

export function readAuth(storage: AuthStorage) {
  const raw = storage.getItem(authStorageKey);
  if (raw === null) return { registered: [], session: undefined, invalid: false };
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || !("version" in data) || data.version !== authConfig.storageVersion ||
      !("registered" in data) || !Array.isArray(data.registered)) return { registered: [], session: undefined, invalid: true };
    const registered = demoAccounts.filter(({ id, registered }) => !registered && Array.isArray(data.registered) && data.registered.includes(id)).map(({ id }) => id);
    return { registered, session: "session" in data ? data.session : undefined, invalid: false };
  } catch {
    return { registered: [], session: undefined, invalid: true };
  }
}

export function writeAuth(storage: AuthStorage, registered: readonly string[], session?: AuthSession) {
  if (!session && !registered.length) storage.removeItem(authStorageKey);
  else storage.setItem(authStorageKey, JSON.stringify({ version: authConfig.storageVersion, registered, session }));
}

function validSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== "object") return false;
  const { sessionId, userId, createdAt, expiresAt, version, isMock } = value as Partial<AuthSession>;
  return typeof sessionId === "string" && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/.test(sessionId) &&
    typeof userId === "string" && typeof createdAt === "number" && Number.isSafeInteger(createdAt) && createdAt >= 0 &&
    typeof expiresAt === "number" && Number.isSafeInteger(expiresAt) && expiresAt === createdAt + authConfig.sessionLifetime &&
    version === authConfig.storageVersion && isMock === true;
}

export function getCurrentSession(storage: AuthStorage, now: number): AuthState {
  try {
    const { registered, session, invalid } = readAuth(storage);
    if (invalid) return { status: "anonymous", issue: "invalid-session" };
    if (session === undefined) return { status: "anonymous" };
    if (!validSession(session)) return { status: "anonymous", issue: "invalid-session" };
    const account = demoAccounts.find(({ id }) => id === session.userId);
    if (!account || session.createdAt > now || (!account.registered && !registered.includes(account.id))) {
      return { status: "anonymous", issue: "invalid-session" };
    }
    if (session.expiresAt <= now) return { status: "expired" };
    return { status: "authenticated", session, user: userFor(account) };
  } catch {
    return { status: "anonymous", issue: "storage" };
  }
}

export function createSession(storage: AuthStorage, account: DemoAccount, registered: readonly string[], now: number): SignedIn {
  const session: AuthSession = {
    sessionId: crypto.randomUUID(), userId: account.id, createdAt: now,
    expiresAt: now + authConfig.sessionLifetime, version: authConfig.storageVersion, isMock: true,
  };
  writeAuth(storage, registered, session);
  return { status: "authenticated", session, user: userFor(account) };
}

export function logout(storage: AuthStorage) {
  writeAuth(storage, readAuth(storage).registered);
}
