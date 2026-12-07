import { Campaign, TrustBenefits } from "@/features/home/campaign";
import { Editorial, NewsletterSection } from "@/features/home/editorial";
import { BestSellers, Catalog, Categories, Collections } from "@/features/home/shop-sections";
import { getCollections } from "@/features/collections/service";
import { getProducts } from "@/features/products/service";

export default function Home() {
  const collections = getCollections();
  const products = getProducts();

  return (
    <>
      <Campaign />
      <Categories />
      <Catalog products={products} collections={collections} />
      <Collections collections={collections} />
      <BestSellers products={products} />
      <Editorial />
      <TrustBenefits />
      <NewsletterSection />
    </>
  );
}
