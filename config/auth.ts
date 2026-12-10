export const authConfig = {
  code: "123456",
  otpLength: 6,
  otpLifetime: 180_000,
  resendDelay: 60_000,
  maxAttempts: 5,
  lockoutDuration: 60_000,
  sessionLifetime: 8 * 60 * 60 * 1000,
  storageVersion: 1,
} as const;
