import { ProductCard } from "@/features/products/components/ProductCard";
import type { Product } from "@/features/products/schema";

export function ProductGrid({ products }: { products: Product[] }) {
  // 285px still fits three cards in a 1024px window when a scrollbar takes part of the width.
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,285px),1fr))] gap-[30px]">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
