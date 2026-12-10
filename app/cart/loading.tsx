import { CartShell, CartSkeleton } from "@/features/cart/cart-shell";

export default function Loading() {
  return <CartShell><CartSkeleton /></CartShell>;
}
