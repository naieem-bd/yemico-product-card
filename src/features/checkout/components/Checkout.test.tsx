import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCartStore } from "@/features/cart/store";
import { placeOrder, type PlaceOrderResult } from "@/features/checkout/actions";
import { Checkout } from "@/features/checkout/components/Checkout";
import { useOrderStore } from "@/features/checkout/orderStore";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/checkout/actions", () => ({ placeOrder: vi.fn() }));

const gooseberry = { id: "gooseberry", name: "Gooseberry", pricePerKg: 120 };
const orange = { id: "orange", name: "Orange", pricePerKg: 220 };
const products = [gooseberry, orange];
const cartCheckout = <Checkout products={products} />;
const buyNowCheckout = <Checkout products={products} buyNow={{ orange: 2 }} />;

const cart = { gooseberry: 2, orange: 1 };
const details = {
  "Full name": "Rahima Khatun",
  "Mobile number": "+88 01712-345678",
  Address: "House 4, Road 2, Dhanmondi",
  "Note for the rider (optional)": "Ring twice",
};
const placed: PlaceOrderResult = {
  status: "placed",
  order: { lines: [{ name: "Orange", quantity: 2 }], total: 500 },
};

beforeEach(() => {
  replace.mockReset();
  vi.mocked(placeOrder).mockReset();
  useCartStore.setState({ ...useCartStore.getInitialState(), quantities: cart }, true);
  useOrderStore.setState(useOrderStore.getInitialState(), true);
});

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const summary = () => within(screen.getByRole("complementary", { name: "Order summary" }));
const toPay = () => summary().getByText("To pay").nextSibling;

function fillIn(values: Partial<typeof details> = details) {
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(field(label), { target: { value } });
  }
}

function expectDetailsKept() {
  for (const [label, value] of Object.entries(details)) expect(field(label)).toHaveValue(value);
}

// Not a click on the button: jsdom would submit, but this also covers the Enter key.
const submit = () =>
  fireEvent.submit(screen.getByRole("form", { name: "Where should we deliver?" }));

/** Lets the test decide when the server answers. */
function holdAnswer() {
  const { promise, resolve, reject } = Promise.withResolvers<PlaceOrderResult>();
  vi.mocked(placeOrder).mockReturnValueOnce(promise);
  return {
    answer: (result: PlaceOrderResult) => act(async () => resolve(result)),
    fail: () => act(async () => reject(new TypeError("Failed to fetch"))),
  };
}

describe("the order summary", () => {
  it("shows the cart and follows it", () => {
    render(cartCheckout);
    expect(summary().getByText("2 KG at ৳120")).toBeInTheDocument();
    expect(summary().getByText("Delivery").nextSibling).toHaveTextContent("৳60");
    expect(toPay()).toHaveTextContent("৳520");

    act(() => useCartStore.getState().setQuantity("gooseberry", 3));
    expect(toPay()).toHaveTextContent("৳640");
  });

  it("shows only the Buy now product, whatever is in the cart", () => {
    render(buyNowCheckout);

    expect(summary().queryByText("Gooseberry")).not.toBeInTheDocument();
    expect(summary().getByText("2 KG at ৳220")).toBeInTheDocument();
    expect(toPay()).toHaveTextContent("৳500");
  });

  it("gives way to the empty state when the last product is removed", () => {
    render(cartCheckout);

    act(() => useCartStore.getState().clear());

    expect(screen.getByRole("heading", { name: "Nothing here yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all products" })).toHaveAttribute("href", "/");
    expect(screen.queryByLabelText("Full name")).not.toBeInTheDocument();
  });
});

describe("before the saved cart has loaded", () => {
  it("shows neither the empty state nor a working button, then the cart", async () => {
    const error = vi.spyOn(console, "error");
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(cartCheckout);
    expect(container).toHaveTextContent("Loading your cart");
    expect(container).not.toHaveTextContent("Nothing here yet");
    expect(screen.getByRole("button", { name: "Place order" })).toBeDisabled();

    const root = await act(async () => hydrateRoot(container, cartCheckout));

    expect(toPay()).toHaveTextContent("৳520");
    expect(screen.getByRole("button", { name: "Place order" })).toBeEnabled();
    expect(error).not.toHaveBeenCalled();

    act(() => root.unmount());
    container.remove();
    error.mockRestore();
  });

  it("already has the Buy now product in the HTML of the server", () => {
    const html = renderToString(buyNowCheckout);

    expect(html).toContain("2 KG at ৳220");
    expect(html).toContain("৳500");
  });
});

describe("invalid details", () => {
  it("shows an error under each field and moves focus to the first", () => {
    render(cartCheckout);
    fillIn({ "Full name": "Rahima Khatun", "Mobile number": "0123" });
    submit();

    expect(field("Full name")).not.toHaveAccessibleDescription();
    expect(field("Mobile number")).toHaveAccessibleDescription(
      "Enter 11 digits, starting with 01.",
    );
    expect(field("Mobile number")).toBeInvalid();
    expect(field("Address")).toHaveAccessibleDescription(
      "Enter a house, road and area so the rider can find it.",
    );
    expect(field("Mobile number")).toHaveFocus();
    expect(field("Mobile number")).toHaveValue("0123");
    expect(placeOrder).not.toHaveBeenCalled();
  });

  it("clears only the error of the field that changes", () => {
    render(cartCheckout);
    submit();
    fillIn({ "Full name": "R" });

    expect(field("Full name")).toBeValid();
    expect(field("Full name")).not.toHaveAccessibleDescription();
    expect(field("Address")).toBeInvalid();
  });

  it("shows the errors that only the server found", async () => {
    vi.mocked(placeOrder).mockResolvedValue({
      status: "invalid-details",
      errors: { address: "Use 200 characters or fewer." },
    });
    render(cartCheckout);
    fillIn();
    submit();

    await waitFor(() => expect(field("Address")).toHaveFocus());
    expect(field("Address")).toHaveAccessibleDescription("Use 200 characters or fewer.");
    expectDetailsKept();
  });
});

describe("placing the order", () => {
  it("sends only details, ids, quantities and the total that was shown", async () => {
    vi.mocked(placeOrder).mockResolvedValue(placed);
    render(cartCheckout);
    fillIn();
    submit();

    await waitFor(() => expect(replace).toHaveBeenCalled());
    expect(placeOrder).toHaveBeenCalledExactlyOnceWith({
      delivery: {
        name: "Rahima Khatun",
        phone: "01712345678",
        address: "House 4, Road 2, Dhanmondi",
        note: "Ring twice",
      },
      lines: [
        { productId: "gooseberry", quantity: 2 },
        { productId: "orange", quantity: 1 },
      ],
      seenTotal: 520,
    });
  });

  it("empties the cart after a cart order, without showing the empty state", async () => {
    vi.mocked(placeOrder).mockResolvedValue(placed);
    render(cartCheckout);
    fillIn();
    submit();

    await waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith("/checkout/success"));
    expect(useCartStore.getState().quantities).toEqual({});
    expect(useOrderStore.getState().order).toEqual({ type: "cart", ...placed.order });
    expect(toPay()).toHaveTextContent("৳520");
  });

  it("leaves the cart alone after a Buy now order", async () => {
    vi.mocked(placeOrder).mockResolvedValue(placed);
    render(buyNowCheckout);
    fillIn();
    submit();

    await waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith("/checkout/success"));
    expect(useCartStore.getState().quantities).toEqual(cart);
    expect(useOrderStore.getState().order).toEqual({ type: "buy-now", ...placed.order });
  });

  it("ignores a second submission while sending and after it was placed", async () => {
    const server = holdAnswer();
    render(cartCheckout);
    fillIn();
    submit();
    submit();

    const button = screen.getByRole("button", { name: "Placing order…" });
    expect(button).toHaveAttribute("aria-disabled", "true");

    await server.answer(placed);
    submit();
    expect(placeOrder).toHaveBeenCalledOnce();
  });

  it("keeps showing the order that was sent when the cart changes meanwhile", async () => {
    const server = holdAnswer();
    render(cartCheckout);
    fillIn();
    submit();

    act(() => useCartStore.getState().remove("orange"));
    expect(toPay()).toHaveTextContent("৳520");

    await server.fail();
    expect(toPay()).toHaveTextContent("৳300");
  });
});

describe("when the order is not placed", () => {
  it("shows the new total after a price change and sends it on the next try", async () => {
    vi.mocked(placeOrder).mockResolvedValueOnce({
      status: "problem",
      reason: "price-changed",
      message: "Prices have changed since you opened this page.",
    });
    const { rerender } = render(cartCheckout);
    fillIn();
    submit();
    await screen.findByRole("alert");

    // What refresh() does in the app: the page sends the current prices.
    rerender(<Checkout products={[gooseberry, { ...orange, pricePerKg: 250 }]} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Prices have changed since you opened this page. The new total is ৳550. Check your order, then place it again.",
    );
    expect(replace).not.toHaveBeenCalled();
    expect(useCartStore.getState().quantities).toEqual(cart);
    expectDetailsKept();

    vi.mocked(placeOrder).mockResolvedValueOnce(placed);
    submit();
    await waitFor(() => expect(replace).toHaveBeenCalled());
    expect(placeOrder).toHaveBeenLastCalledWith(expect.objectContaining({ seenTotal: 550 }));
  });

  it("keeps the form after a network failure and can try again", async () => {
    const server = holdAnswer();
    render(cartCheckout);
    fillIn();
    submit();
    await server.fail();

    expect(screen.getByRole("alert")).toHaveTextContent("We could not reach the shop.");
    expectDetailsKept();
    expect(useCartStore.getState().quantities).toEqual(cart);

    vi.mocked(placeOrder).mockResolvedValueOnce(placed);
    submit();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await waitFor(() => expect(replace).toHaveBeenCalled());
  });
});
