import { Campaign } from "@/features/home/campaign";
import { Editorial } from "@/features/home/editorial";
import { Catalog, Categories, Collections } from "@/features/home/shop-sections";
import { getCollections } from "@/features/collections/service";
import { getProducts } from "@/features/products/service";

export default function Home() {
  const collections = getCollections();

  return (
    <>
      <Campaign />
      <Categories />
      <Collections collections={collections} />
      <Catalog products={getProducts()} collections={collections} />
      <Editorial />
    </>
  );
}
