export const mockPaymentMethod = {
  id: "mock-online",
  title: "پرداخت آنلاین آزمایشی",
  description: "پرداخت شبیه‌سازی‌شده برای بررسی فرایند خرید؛ هیچ مبلغی از حساب شما کسر نمی‌شود.",
} as const;

export type PaymentOutcome = "success" | "failed" | "cancelled";

export interface PaymentAttempt {
  id: string;
  sessionId: string;
  amount: number;
  currency: "toman";
  createdAt: number;
  fingerprint: string;
  status: "pending" | PaymentOutcome;
}
