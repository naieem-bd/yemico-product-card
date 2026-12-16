export type FruitStyle = {
  /** Body gradient, from the highlight to the shadow. */
  light: string;
  mid: string;
  dark: string;
  /** Lines or dots on the skin. */
  lineColor: string;
  lineWidth: number;
  lineOpacity: number;
  topColor: string;
  /** Height of the fruit compared with its width. */
  squash: number;
  skin:
    | { kind: "dots" }
    | {
        kind: "lines";
        /** Latitude in degrees where the lines start. -84 is near the bottom, 90 is the top. */
        from: number;
        /** Distance from the center. The body has a radius of 78. */
        radius: number;
        /** How far the lines swing sideways, in radians. */
        zigzag: number;
      };
  top: "cap" | "crown" | "star";
  foliage: "none" | "sprigs" | "leaves";
};

const plainLines: FruitStyle["skin"] = { kind: "lines", from: -84, radius: 77, zigzag: 0 };

const neutralStyle: FruitStyle = {
  light: "#F1EBCF",
  mid: "#CFC592",
  dark: "#948A56",
  lineColor: "#FBF8E6",
  lineWidth: 2,
  lineOpacity: 0.5,
  topColor: "#5B5A1F",
  squash: 1,
  skin: plainLines,
  top: "cap",
  foliage: "none",
};

// A Map, because a plain object would also answer to ids such as "constructor".
const fruitStyles = new Map<string, FruitStyle>([
  [
    "gooseberry",
    {
      light: "#EDF5A6",
      mid: "#C6DC55",
      dark: "#7FA52B",
      lineColor: "#F3F9C4",
      lineWidth: 2,
      lineOpacity: 0.75,
      topColor: "#5B5A1F",
      squash: 1,
      skin: plainLines,
      top: "cap",
      foliage: "sprigs",
    },
  ],
  [
    "orange",
    {
      light: "#FFD795",
      mid: "#F8A136",
      dark: "#D4700F",
      lineColor: "#B85C0A",
      lineWidth: 3.5,
      lineOpacity: 0.4,
      topColor: "#5C7A2A",
      squash: 1,
      skin: { kind: "dots" },
      top: "cap",
      foliage: "leaves",
    },
  ],
  [
    "tomato",
    {
      light: "#FFA58C",
      mid: "#E5482F",
      dark: "#AE2418",
      lineColor: "#AE2418",
      lineWidth: 2.5,
      lineOpacity: 0.45,
      topColor: "#2F7F3E",
      squash: 0.86,
      skin: { kind: "lines", from: 12, radius: 77, zigzag: 0 },
      top: "star",
      foliage: "none",
    },
  ],
  [
    "pomegranate",
    {
      light: "#F6A9AE",
      mid: "#CB3B60",
      dark: "#7F1838",
      lineColor: "#F7C3C9",
      lineWidth: 2,
      lineOpacity: 0.35,
      topColor: "#93203F",
      squash: 0.94,
      skin: plainLines,
      top: "crown",
      foliage: "none",
    },
  ],
  [
    "watermelon",
    {
      light: "#A9D46F",
      mid: "#5FA544",
      dark: "#2C6B2E",
      lineColor: "#1F5429",
      lineWidth: 9,
      lineOpacity: 0.75,
      topColor: "#8A7A3A",
      squash: 1,
      skin: { kind: "lines", from: -84, radius: 75, zigzag: 0.09 },
      top: "cap",
      foliage: "none",
    },
  ],
]);

/** The drawing settings for a product, or a neutral fruit when there are none. */
export function getFruitStyle(productId: string): FruitStyle {
  return fruitStyles.get(productId) ?? neutralStyle;
}
