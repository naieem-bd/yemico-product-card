import { describe, expect, it } from "vitest";
import { deliverySchema, getDeliveryErrors, orderSchema } from "@/features/checkout/schema";

const details = {
  name: "Rahima Khatun",
  phone: "01712345678",
  address: "House 4, Road 2",
  note: "",
};

function errorsFor(change: Partial<Record<keyof typeof details, unknown>>) {
  const result = deliverySchema.safeParse({ ...details, ...change });
  return result.success ? {} : getDeliveryErrors(result.error);
}

const NAME_ERROR = "Enter the name of the person receiving it.";
const PHONE_ERROR = "Enter 11 digits, starting with 01.";
const ADDRESS_ERROR = "Enter a house, road and area so the rider can find it.";

describe("deliverySchema", () => {
  it("trims every value", () => {
    const padded = {
      name: "  Rahima Khatun ",
      phone: " 01712345678 ",
      address: "\tHouse 4, Road 2\n",
      note: "  Ring twice  ",
    };

    expect(deliverySchema.parse(padded)).toEqual({ ...details, note: "Ring twice" });
  });

  it.each([
    "01712345678",
    "01312345678",
    "01912345678",
    "01712-345678",
    "017 1234 5678",
    "+8801712345678",
    "8801712345678",
    "+88 01712-345678",
    "+880 1712-345678",
  ])("accepts the mobile number %j and stores 11 digits", (phone) => {
    expect(deliverySchema.parse({ ...details, phone }).phone).toMatch(/^01[3-9]\d{8}$/);
  });

  it.each([
    "",
    "01212345678",
    "0171234567",
    "017123456789",
    "1712345678",
    "+01712345678",
    "008801712345678",
    "88 88 01712345678",
    "0171234567a",
    "০১৭১২৩৪৫৬৭৮",
    undefined,
    1712345678,
  ])("rejects the mobile number %j", (phone) => {
    expect(errorsFor({ phone })).toEqual({ phone: PHONE_ERROR });
  });

  it.each([
    ["name", 2, 80, NAME_ERROR],
    ["address", 8, 200, ADDRESS_ERROR],
  ] as const)("limits the %s to %i to %i characters", (field, min, max, tooShort) => {
    expect(errorsFor({ [field]: "a".repeat(min) })).toEqual({});
    expect(errorsFor({ [field]: "a".repeat(max) })).toEqual({});
    expect(errorsFor({ [field]: ` ${"a".repeat(min - 1)} ` })).toEqual({ [field]: tooShort });
    expect(errorsFor({ [field]: "a".repeat(max + 1) })).toEqual({
      [field]: `Use ${max} characters or fewer.`,
    });
    expect(errorsFor({ [field]: undefined })).toEqual({ [field]: tooShort });
  });

  it("allows an empty note and up to 300 characters", () => {
    expect(errorsFor({ note: "a".repeat(300) })).toEqual({});
    expect(errorsFor({ note: "a".repeat(301) })).toEqual({
      note: "Use 300 characters or fewer.",
    });
  });

  it("reports every invalid field at once", () => {
    expect(errorsFor({ name: "", phone: "", address: "" })).toEqual({
      name: NAME_ERROR,
      phone: PHONE_ERROR,
      address: ADDRESS_ERROR,
    });
  });
});

describe("orderSchema", () => {
  const lines = [
    { productId: "orange", quantity: 1 },
    { productId: "tomato", quantity: 99 },
  ];
  const order = { delivery: details, lines, seenTotal: 500 };

  it("accepts product ids, quantities and the total the customer saw", () => {
    expect(orderSchema.safeParse(order).success).toBe(true);
  });

  it.each([
    ["no products", { ...order, lines: [] }],
    ["a duplicate product", { ...order, lines: [lines[0], lines[0]] }],
    ["quantity 0", { ...order, lines: [{ productId: "orange", quantity: 0 }] }],
    ["quantity 100", { ...order, lines: [{ productId: "orange", quantity: 100 }] }],
    ["quantity 1.5", { ...order, lines: [{ productId: "orange", quantity: 1.5 }] }],
    ["a text quantity", { ...order, lines: [{ productId: "orange", quantity: "2" }] }],
    ["a malformed id", { ...order, lines: [{ productId: "__proto__", quantity: 1 }] }],
    ["a price", { ...order, lines: [{ ...lines[0], pricePerKg: 1 }] }],
    ["an unknown key", { ...order, delivery_fee: 0 }],
    ["a text total", { ...order, seenTotal: "500" }],
    ["nothing", undefined],
  ])("rejects %s", (_, input) => {
    expect(orderSchema.safeParse(input).success).toBe(false);
  });
});
