"use client";

import { Heart } from "lucide-react";
import { IconButton } from "@/components/ui/primitives";
import { useWishlist } from "./store";

export function WishlistButton({ id, name, className }: { id: string; name: string; className?: string }) {
  const saved = useWishlist(({ ids }) => ids.includes(id));
  const toggle = useWishlist((state) => state.toggle);

  return (
    <IconButton
      label={`علاقه‌مندی: ${name}`}
      aria-pressed={saved}
      className={className}
      onClick={() => toggle(id)}
    >
      <Heart size={20} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </IconButton>
  );
}
