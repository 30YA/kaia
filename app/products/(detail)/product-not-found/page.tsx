import { notFound } from "next/navigation";

// This route deliberately interrupts rendering to produce the product 404.
export const instant = false;

export default function MissingProductPage() {
  notFound();
}
