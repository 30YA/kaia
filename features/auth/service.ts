import { authConfig } from "../../config/auth";
import { isIranianMobile, normalizeDigits, normalizeMobile } from "../../lib/phone";
import type { AuthError, AuthResult, OtpChallenge, RegistrationProof, SignedIn } from "./model";
import { createSession, demoAccounts, readAuth, userFor, type AuthStorage, type DemoAccount } from "./repository";

type Attempt = {
  account: DemoAccount;
  challenge: OtpChallenge;
  lockedUntil: number;
  status: "pending" | "consumed" | "retired";
};

type Verified = { kind: "authenticated"; auth: SignedIn } | { kind: "registration"; proof: RegistrationProof };

function success<T>(value: T): AuthResult<T> { return { ok: true, value }; }
function failure(code: AuthError["code"], availableAt?: number): { ok: false; error: AuthError } {
  return { ok: false, error: { code, availableAt } };
}

export function createMockAuth(storage: AuthStorage, clock = Date.now) {
  const attempts = new Map<string, Attempt>();
  let registration: { id: string; account: DemoAccount; expiresAt: number } | undefined;

  function find(id: string) { return [...attempts.values()].find(({ challenge }) => challenge.id === id); }

  function issue(account: DemoAccount, now: number): AuthResult<OtpChallenge> {
    const previous = attempts.get(account.id);
    if (previous && previous.lockedUntil > now) return failure("locked", previous.lockedUntil);
    if (previous && previous.status !== "consumed" && previous.challenge.resendAvailableAt > now) return failure("cooldown", previous.challenge.resendAvailableAt);

    const challenge = {
      id: crypto.randomUUID(), createdAt: now, expiresAt: now + authConfig.otpLifetime,
      resendAvailableAt: now + authConfig.resendDelay, remainingAttempts: authConfig.maxAttempts,
      maskedPhone: userFor(account).maskedPhone,
    };
    for (const attempt of attempts.values()) {
      if (attempt.status === "pending") attempt.status = "retired";
    }
    attempts.set(account.id, { account, challenge, lockedUntil: 0, status: "pending" });
    registration = undefined;
    return success(challenge);
  }

  return {
    requestOtp(phone: string) {
      const normalized = normalizeMobile(phone);
      if (!isIranianMobile(normalized)) return failure("phone");
      const account = demoAccounts.find(({ phone }) => phone === normalized);
      return account ? issue(account, clock()) : failure("fixture");
    },
    resendOtp(id: string) {
      const attempt = find(id);
      return attempt?.status === "pending" ? issue(attempt.account, clock()) : failure("invalid-challenge");
    },
    abandonOtp(id: string) {
      const attempt = find(id);
      if (attempt?.status === "pending") attempt.status = "retired";
    },
    verifyOtp(id: string, value: string): AuthResult<Verified> {
      const attempt = find(id);
      if (attempt?.status !== "pending") return failure("invalid-challenge");
      const now = clock();
      if (attempt.lockedUntil > now) return failure("locked", attempt.lockedUntil);
      if (attempt.challenge.expiresAt <= now || attempt.challenge.remainingAttempts === 0) return failure("expired");
      const code = normalizeDigits(value).trim();
      if (!/^[0-9]+$/.test(code) || code.length !== authConfig.otpLength) return failure("otp-format");
      if (code !== authConfig.code) {
        attempt.challenge = { ...attempt.challenge, remainingAttempts: attempt.challenge.remainingAttempts - 1 };
        if (attempt.challenge.remainingAttempts > 0) return failure("incorrect");
        attempt.lockedUntil = now + authConfig.lockoutDuration;
        return failure("locked", attempt.lockedUntil);
      }

      try {
        const { registered } = readAuth(storage);
        if (attempt.account.registered || registered.includes(attempt.account.id)) {
          const auth = createSession(storage, attempt.account, registered, now);
          attempt.status = "consumed";
          return success({ kind: "authenticated", auth });
        }
        registration = { id: crypto.randomUUID(), account: attempt.account, expiresAt: now + authConfig.otpLifetime };
        attempt.status = "consumed";
        return success({ kind: "registration", proof: { id: registration.id, maskedPhone: attempt.challenge.maskedPhone } });
      } catch {
        return failure("storage");
      }
    },
    abandonRegistration(id: string) {
      if (registration?.id === id) registration = undefined;
    },
    registerUser(id: string): AuthResult<SignedIn> {
      const now = clock();
      if (registration?.id !== id || now >= registration.expiresAt) return failure("invalid-proof");
      try {
        const { registered } = readAuth(storage);
        const auth = createSession(storage, registration.account, [...new Set([...registered, registration.account.id])], now);
        registration = undefined;
        return success(auth);
      } catch {
        return failure("storage");
      }
    },
  };
}

export const browserAuth = createMockAuth({
  getItem: (key) => sessionStorage.getItem(key),
  setItem: (key, value) => sessionStorage.setItem(key, value),
  removeItem: (key) => sessionStorage.removeItem(key),
});
