export type CategoryId = "tees" | "hoodies";
export type CollectionId = "nature" | "art" | "cosmos";
export type ProductSize = "S" | "M" | "L" | "XL";
export type ColorId = "black" | "bone" | "cream" | "olive" | "charcoal";

export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size: ProductSize;
  color: ColorId;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: CategoryId;
  collectionIds: readonly CollectionId[];
  priceToman: number;
  compareAtPriceToman?: number;
  image: ProductImage;
  colors: readonly ColorId[];
  sizes: readonly ProductSize[];
  variants: readonly ProductVariant[];
  salesCount: number;
  rating: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  createdAt: string;
}

export interface Category {
  id: CategoryId;
  name: string;
}

export interface Collection {
  id: CollectionId;
  name: string;
  description: string;
  image: ProductImage;
}
