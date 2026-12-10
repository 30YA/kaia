import type { ReactNode } from "react";
import { editorialMetadata } from "@/config/editorial-metadata";
import { BrandExperience } from "@/features/brand/experience";
import { getBrandContent } from "@/features/brand/service";

export const ensureStatic = "navigation";

export const metadata = editorialMetadata({
  title: "داستان کایا | فلسفه و هویت برند KAIA",
  description: getBrandContent().hero.description,
  image: getBrandContent().hero.image,
  path: "/about",
});

export default function AboutLayout({ children }: { children: ReactNode }) {
  return <><BrandExperience content={getBrandContent()} />{children}</>;
}
