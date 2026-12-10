import assert from "node:assert/strict";
import { test } from "node:test";
import { authConfig } from "../config/auth";
import type { AuthResult } from "../features/auth/model";
import { safeReturnUrl } from "../features/auth/redirect";
import { authStorageKey, demoAccounts, getCurrentSession, logout, type AuthStorage } from "../features/auth/repository";
import { createMockAuth } from "../features/auth/service";
import { isIranianMobile, normalizeDigits, normalizeMobile } from "../lib/phone";

const [existing, newcomer] = demoAccounts;

function setup() {
  let now = 1_000_000;
  let unavailable = false;
  const data = new Map<string, string>();
  const storage: AuthStorage = {
    getItem: (key) => {
      if (unavailable) throw new Error("blocked");
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      if (unavailable) throw new Error("blocked");
      data.set(key, value);
    },
    removeItem(key) { data.delete(key); },
  };

  return {
    service: createMockAuth(storage, () => now), storage, data,
    current: () => getCurrentSession(storage, now),
    advance: (delta: number) => { now += delta; },
    block: () => { unavailable = true; },
    unblock: () => { unavailable = false; },
  };
}

function value<T>(result: AuthResult<T>) {
  if (!result.ok) throw new Error(result.error.code);
  return result.value;
}

function error<T>(result: AuthResult<T>) {
  if (result.ok) throw new Error("Expected an auth error");
  return result.error.code;
}

test("shares digit normalization with checkout and accepts only Iranian mobile syntax and the mock fixtures", () => {
  const { service } = setup();
  assert.equal(normalizeDigits("۰۱۲۳۴۵۶۷۸۹ / ٠١٢٣٤٥٦٧٨٩"), "0123456789 / 0123456789");
  assert.equal(normalizeMobile(" +۹۸ ۹۰۰ ۰۰۰ ۰۰۰۱ "), existing.phone);
  assert.equal(normalizeMobile("٠٩٠٠٠٠٠٠٠٠١"), existing.phone);
  assert.equal(isIranianMobile(existing.phone), true);
  assert.equal(isIranianMobile("090"), false);
  assert.equal(error(service.requestOtp("090")), "phone");
  assert.equal(error(service.requestOtp("09123456789")), "fixture");
  assert.equal(value(service.requestOtp("۰۹۰۰۰۰۰۰۰۰۱")).remainingAttempts, 5);
});

test("OTP requests create only a challenge, with a deterministic code and explicit expiration", () => {
  const { service, current, advance } = setup();
  const challenge = value(service.requestOtp(existing.phone));
  assert.equal(challenge.expiresAt - challenge.createdAt, authConfig.otpLifetime);
  assert.equal(challenge.resendAvailableAt - challenge.createdAt, authConfig.resendDelay);
  assert.equal(current().status, "anonymous");
  assert.equal(error(service.verifyOtp("missing", authConfig.code)), "invalid-challenge");
  assert.equal(error(service.verifyOtp(challenge.id, "123")), "otp-format");
  assert.equal(error(service.verifyOtp(challenge.id, "000000")), "incorrect");
  advance(authConfig.otpLifetime);
  assert.equal(error(service.verifyOtp(challenge.id, authConfig.code)), "expired");
  assert.equal(current().status, "anonymous");
  assert.notEqual(value(service.resendOtp(challenge.id)).id, challenge.id);
});

test("resend respects cooldown, invalidates the old challenge and enforces lockout across edit and re-request", () => {
  const { service, advance } = setup();
  const first = value(service.requestOtp(existing.phone));
  assert.equal(error(service.resendOtp(first.id)), "cooldown");
  assert.equal(error(service.requestOtp(existing.phone)), "cooldown");
  advance(authConfig.resendDelay);
  const next = value(service.resendOtp(first.id));
  assert.notEqual(next.id, first.id);
  assert.equal(next.remainingAttempts, authConfig.maxAttempts);
  assert.equal(error(service.verifyOtp(first.id, authConfig.code)), "invalid-challenge");
  for (let count = 1; count < authConfig.maxAttempts; count++) assert.equal(error(service.verifyOtp(next.id, "000000")), "incorrect");
  advance(authConfig.resendDelay + 1);
  assert.equal(error(service.verifyOtp(next.id, "000000")), "locked");
  assert.equal(error(service.verifyOtp(next.id, authConfig.code)), "locked");
  assert.equal(error(service.resendOtp(next.id)), "locked");
  service.abandonOtp(next.id);
  assert.equal(error(service.verifyOtp(next.id, authConfig.code)), "invalid-challenge");
  assert.equal(error(service.requestOtp(existing.phone)), "locked");
  advance(authConfig.lockoutDuration);
  assert.equal(value(service.requestOtp(existing.phone)).remainingAttempts, authConfig.maxAttempts);
});

test("starting a challenge for another fixture retires the previous code without resetting its cooldown", () => {
  const { service } = setup();
  const first = value(service.requestOtp(existing.phone));
  const next = value(service.requestOtp(newcomer.phone));
  assert.equal(error(service.verifyOtp(first.id, authConfig.code)), "invalid-challenge");
  assert.equal(error(service.resendOtp(first.id)), "invalid-challenge");
  assert.equal(error(service.requestOtp(existing.phone)), "cooldown");
  assert.equal(value(service.verifyOtp(next.id, authConfig.code)).kind, "registration");
});

test("a challenge at the attempt limit must be replaced even after the timer elapses", () => {
  const { service, advance } = setup();
  const challenge = value(service.requestOtp(existing.phone));
  for (let count = 0; count < authConfig.maxAttempts; count++) service.verifyOtp(challenge.id, "000000");
  advance(authConfig.lockoutDuration);
  assert.equal(error(service.verifyOtp(challenge.id, authConfig.code)), "expired");
  assert.notEqual(value(service.resendOtp(challenge.id)).id, challenge.id);
});

test("existing fixtures get a single persisted session after verification and a used OTP cannot be replayed", () => {
  const { service, storage, data, current, advance } = setup();
  const challenge = value(service.requestOtp(existing.phone));
  const result = value(service.verifyOtp(challenge.id, "١٢۳۴٥٦"));
  assert.equal(result.kind, "authenticated");
  if (result.kind !== "authenticated") return;
  assert.equal(result.auth.session.expiresAt - result.auth.session.createdAt, authConfig.sessionLifetime);
  assert.deepEqual(current(), result.auth);
  assert.equal(error(service.verifyOtp(challenge.id, authConfig.code)), "invalid-challenge");
  const persisted = data.get(authStorageKey) ?? "";
  assert.ok(!persisted.includes(challenge.id) && !persisted.includes(existing.phone) && !persisted.includes(existing.alias));
  advance(authConfig.sessionLifetime - 1);
  assert.deepEqual(current(), result.auth);
  advance(1);
  assert.equal(current().status, "expired");
  logout(storage);
  assert.equal(current().status, "anonymous");
});

test("new fixtures can register only with a verified one-use proof and stay registered after logout", () => {
  const { service, storage, current, data } = setup();
  data.set("kaia-cart", "cart data");
  data.set("kaia-wishlist", "wishlist data");
  assert.equal(error(service.registerUser("guessed")), "invalid-proof");
  const challenge = value(service.requestOtp(newcomer.phone));
  const next = value(service.verifyOtp(challenge.id, authConfig.code));
  assert.equal(next.kind, "registration");
  if (next.kind !== "registration") return;
  assert.equal(current().status, "anonymous");
  const registration = value(service.registerUser(next.proof.id));
  assert.equal(registration.user.id, newcomer.id);
  assert.equal(error(service.registerUser(next.proof.id)), "invalid-proof");
  assert.ok(!data.get(authStorageKey)?.includes(next.proof.id));
  logout(storage);
  assert.equal(current().status, "anonymous");
  assert.equal(data.get("kaia-cart"), "cart data");
  assert.equal(data.get("kaia-wishlist"), "wishlist data");
  const afterReload = createMockAuth(storage);
  const again = value(afterReload.requestOtp(newcomer.phone));
  assert.equal(value(afterReload.verifyOtp(again.id, authConfig.code)).kind, "authenticated");
});

test("refresh drops in-memory OTP and proofs, and abandoned or expired registration cannot succeed", () => {
  const { service, storage, advance } = setup();
  const challenge = value(service.requestOtp(newcomer.phone));
  const reloaded = createMockAuth(storage);
  assert.equal(error(reloaded.verifyOtp(challenge.id, authConfig.code)), "invalid-challenge");
  const result = value(service.verifyOtp(challenge.id, authConfig.code));
  assert.equal(result.kind, "registration");
  if (result.kind !== "registration") return;
  assert.equal(error(reloaded.registerUser(result.proof.id)), "invalid-proof");
  advance(authConfig.otpLifetime);
  assert.equal(error(service.registerUser(result.proof.id)), "invalid-proof");
  service.abandonRegistration(result.proof.id);
  assert.equal(error(service.registerUser(result.proof.id)), "invalid-proof");
});

test("invalid persistence and blocked writes do not manufacture a recovered session", () => {
  const { service, current, block, unblock, data } = setup();
  data.set(authStorageKey, "{bad json");
  assert.deepEqual(current(), { status: "anonymous", issue: "invalid-session" });
  block();
  assert.deepEqual(current(), { status: "anonymous", issue: "storage" });
  const challenge = value(service.requestOtp(existing.phone));
  assert.equal(error(service.verifyOtp(challenge.id, authConfig.code)), "storage");
  unblock();
  const result = value(service.verifyOtp(challenge.id, authConfig.code));
  assert.equal(result.kind, "authenticated");
  if (result.kind !== "authenticated") return;
  data.set(authStorageKey, JSON.stringify({
    version: authConfig.storageVersion,
    registered: [],
    session: { ...result.auth.session, userId: "unknown" },
  }));
  assert.deepEqual(current(), { status: "anonymous", issue: "invalid-session" });
});

test("only known internal paths are allowed and their parameters never propagate", () => {
  assert.equal(safeReturnUrl("/cart"), "/cart");
  assert.equal(safeReturnUrl("%2Fcheckout%3Fstep%3Dreview"), "/checkout");
  assert.equal(safeReturnUrl("/products?q=hoodie#search"), "/products");
  for (const route of [
    null, "", "https://example.test", "javascript:alert(1)", "//example.test", "/%2fexample.test",
    "/%252fexample.test", "/\\example.test", "/%5cexample.test", "/auth", "/auth?returnTo=%2Fauth", "/checkout/result",
    "/%00cart", "/cart%09", "/cart%ZZ", "/products/../account", "/admin",
  ]) assert.equal(safeReturnUrl(route), "/account", String(route));
});
