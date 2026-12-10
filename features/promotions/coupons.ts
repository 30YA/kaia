import type { CategoryId } from "../products/types";

type Coupon = {
  kind: "percent" | "fixed";
  value: number;
  minimum?: number;
  maximum?: number;
  expiresAt?: number;
  active?: boolean;
  productIds?: readonly string[];
  categoryIds?: readonly CategoryId[];
};

const coupons = new Map<string, Coupon>([
  ["KAIA10", { kind: "percent", value: 10, maximum: 500_000 }],
  ["KAIA200", { kind: "fixed", value: 200_000, minimum: 2_000_000 }],
  ["INACTIVE", { kind: "fixed", value: 100_000, active: false }],
  ["EXPIRED", { kind: "percent", value: 10, expiresAt: Date.UTC(2020, 0, 1) }],
]);

export const couponMessages = {
  invalid: "کد تخفیف واردشده معتبر نیست.",
  expired: "اعتبار این کد تخفیف به پایان رسیده است.",
  minimum: "مبلغ سفارش برای استفاده از این کد کافی نیست.",
  active: "کد تخفیف با موفقیت اعمال شد.",
};

export function normalizeCoupon(code: string) {
  return code.trim().toUpperCase();
}

type CouponLine = {
  item: { productId: string };
  categoryId?: CategoryId;
  issue?: string;
  lineTotal: number;
};

export function evaluateCoupon(code: string | null, subtotal: number, now = Date.now(), lines: readonly CouponLine[] = []) {
  if (code === null) return { status: "none", amount: 0 } as const;
  return evaluatePromotion(coupons.get(normalizeCoupon(code)), subtotal, now, lines);
}

export function evaluatePromotion(coupon: Coupon | undefined, subtotal: number, now: number, lines: readonly CouponLine[]) {
  if (!coupon || coupon.active === false) return { status: "invalid", amount: 0 } as const;
  if (coupon.expiresAt !== undefined && now >= coupon.expiresAt) return { status: "expired", amount: 0 } as const;
  const eligible = coupon.productIds || coupon.categoryIds
    ? Math.min(subtotal, lines.reduce((amount, { item, categoryId, issue, lineTotal }) => {
        if (issue || coupon.productIds && !coupon.productIds.includes(item.productId) ||
            coupon.categoryIds && (!categoryId || !coupon.categoryIds.includes(categoryId))) return amount;
        return amount + lineTotal;
      }, 0))
    : subtotal;
  if (eligible <= 0 || eligible < (coupon.minimum ?? 0)) return { status: "minimum", amount: 0 } as const;

  // Round down once, on the aggregate eligible merchandise subtotal.
  const amount = coupon.kind === "percent"
    ? Math.floor(eligible / 100) * coupon.value + Math.floor((eligible % 100) * coupon.value / 100)
    : coupon.value;
  return { status: "active", amount: Math.min(eligible, amount, coupon.maximum ?? eligible) } as const;
}
