import type { Metadata } from "next";
import { getProducts } from "@/features/products/service";
import { AccountWishlist } from "@/features/wishlist/account-wishlist";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "علاقه‌مندی‌ها | کایا" };

export default function Page() {
  const products = getProducts().map(({ id, slug, name, image, colors, priceToman, compareAtPriceToman, isNew, isBestSeller, variants }) => ({
    id, slug, name, image, colors, priceToman, compareAtPriceToman, isNew, isBestSeller,
    variants: variants.map(({ stock }) => ({ stock })),
  }));
  return <AccountWishlist products={products} />;
}
