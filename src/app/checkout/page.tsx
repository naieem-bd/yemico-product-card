import type { Metadata } from "next";
import { readCheckoutRequest } from "@/features/checkout/checkoutRequest";
import { Checkout } from "@/features/checkout/components/Checkout";
import { EmptyCheckout } from "@/features/checkout/components/EmptyCheckout";
import { getProducts } from "@/features/products/api";

export const metadata: Metadata = {
  title: "Checkout | Yemico",
  robots: { index: false },
};

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  // Only what the summary shows, because all of it is sent to the browser.
  const products = (await getProducts()).map(({ id, name, pricePerKg }) => ({
    id,
    name,
    pricePerKg,
  }));
  const request = readCheckoutRequest(await searchParams, products);

  switch (request.type) {
    case "nothing":
      return <EmptyCheckout />;
    case "buy-now":
      return (
        <Checkout
          products={[request.product]}
          buyNow={{ [request.product.id]: request.quantity }}
        />
      );
    case "cart":
      return <Checkout products={products} />;
  }
}
