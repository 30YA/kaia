import { authConfig } from "../../config/auth";

export interface AuthUser {
  id: string;
  displayName: string;
  maskedPhone: string;
  isMock: true;
}

export interface AuthSession {
  sessionId: string;
  userId: string;
  createdAt: number;
  expiresAt: number;
  version: typeof authConfig.storageVersion;
  isMock: true;
}

export type AuthState =
  | { status: "initializing" | "expired" }
  | { status: "anonymous"; issue?: "invalid-session" | "storage" }
  | { status: "authenticated"; session: AuthSession; user: AuthUser };

export interface OtpChallenge {
  id: string;
  createdAt: number;
  expiresAt: number;
  resendAvailableAt: number;
  remainingAttempts: number;
  maskedPhone: string;
}

export interface RegistrationProof {
  id: string;
  maskedPhone: string;
}

export type AuthError = {
  code: "phone" | "fixture" | "otp-format" | "incorrect" | "expired" | "locked" | "cooldown" | "invalid-challenge" | "invalid-proof" | "storage" | "unexpected";
  availableAt?: number;
};

export type AuthResult<T> = { ok: true; value: T } | { ok: false; error: AuthError };
export type SignedIn = Extract<AuthState, { status: "authenticated" }>;

export const authMessages: Record<AuthError["code"], string> = {
  phone: "شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.",
  fixture: "برای ورود آزمایشی، یکی از شماره‌های نمونه را انتخاب کن.",
  "otp-format": "کد تأیید را با ۶ رقم وارد کن.",
  incorrect: "کد تأیید واردشده درست نیست.",
  expired: "اعتبار کد تأیید به پایان رسیده است. کد جدید دریافت کن.",
  locked: "تعداد تلاش‌های مجاز به پایان رسیده است. کمی بعد دوباره تلاش کن.",
  cooldown: "برای دریافت کد جدید، تا پایان زمان مشخص‌شده منتظر بمان.",
  "invalid-challenge": "اطلاعات تأیید در دسترس نیست. دوباره شماره موبایلت رو وارد کن.",
  "invalid-proof": "اعتبار تأیید شماره به پایان رسیده است. دوباره از مرحلهٔ شماره موبایل شروع کن.",
  storage: "ذخیره یا بازیابی نشست در این تب ممکن نیست. دسترسی مرورگر به داده‌های این سایت را بررسی کن.",
  unexpected: "مشکلی در فرایند ورود به وجود آمده است. دوباره تلاش کن.",
};
