import Link from "next/link";
import { CartButton } from "@/features/cart/components/CartButton";
import { getProducts } from "@/features/products/api";

export async function Header() {
  const products = await getProducts();

  return (
    <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-[clamp(16px,4vw,40px)] pt-[18px] pb-2.5">
      <Link
        href="/"
        aria-label="Yemico, back to products"
        className="inline-flex min-h-11 items-center text-[28px] font-extrabold tracking-[-0.02em] text-leaf hover:text-leaf-hover active:text-leaf-pressed"
      >
        yemico
      </Link>
      {/* Only what the cart shows, because all of it is sent to the browser. */}
      <CartButton
        products={products.map(({ id, name, pricePerKg }) => ({ id, name, pricePerKg }))}
      />
    </header>
  );
}
