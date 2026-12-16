import { getProducts } from "@/features/products/api";
import { ProductGrid } from "@/features/products/components/ProductGrid";

// Seconds. Next.js reads this at build time, so it must be a literal number.
export const revalidate = 3600;

export default async function HomePage() {
  const products = await getProducts();

  return (
    <main className="mx-auto w-full max-w-[1200px] px-[clamp(16px,4vw,40px)] pt-5 pb-10">
      <h1 className="mb-4 text-[23px] leading-[1.2] font-bold tracking-[-0.01em]">Fresh produce</h1>
      <ProductGrid products={products} />
    </main>
  );
}
