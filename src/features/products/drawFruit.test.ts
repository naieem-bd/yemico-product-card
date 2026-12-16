import { describe, expect, it } from "vitest";
import { drawFruit } from "@/features/products/drawFruit";
import { getFruitStyle } from "@/features/products/fruitStyles";

const fruits = ["gooseberry", "orange", "tomato", "pomegranate", "watermelon"];

const draw = (id: string, degrees: number) => drawFruit(getFruitStyle(id), degrees);

describe("drawFruit", () => {
  it.each([...fruits, "unknown-fruit"])("keeps the approved drawing of %s", (id) => {
    expect(draw(id, 57)).toMatchSnapshot();
  });

  it.each([...fruits, "unknown-fruit"])("draws %s the same at 0 and 360 degrees", (id) => {
    expect(draw(id, 360)).toEqual(draw(id, 0));
  });

  it("wraps negative angles", () => {
    expect(draw("orange", -90)).toEqual(draw("orange", 270));
  });

  it("changes when the fruit turns", () => {
    expect(draw("tomato", 58)).not.toEqual(draw("tomato", 57));
  });

  it("orders the three pieces from back to front", () => {
    const depths = draw("orange", 57).pieces.map(({ depth }) => depth);

    expect(depths).toHaveLength(3);
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
  });
});

describe("getFruitStyle", () => {
  // "constructor" is a valid product id, and also a property of every plain object.
  it.each(["unknown-fruit", "constructor"])("gives %s the neutral style", (id) => {
    expect(getFruitStyle(id)).toEqual(getFruitStyle("another-unknown-fruit"));
    expect(getFruitStyle(id)).toHaveProperty("foliage", "none");
  });
});
