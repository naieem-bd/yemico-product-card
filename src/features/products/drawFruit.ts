import type { FruitStyle } from "@/features/products/fruitStyles";

type FruitPiece = {
  /** Larger is closer to the viewer. */
  depth: number;
  transform: string;
  skinPath: string;
  topPath: string;
};

export type FruitDrawing = {
  /** From back to front, so the closest piece is painted last. */
  pieces: FruitPiece[];
  stemPath: string;
  leafPath: string;
  /** The marker on the turning circle. */
  marker: { x: string; y: string };
};

const ORBIT_RADIUS = 72;
const THIRD_OF_TURN = 2.094;
// The camera looks down on the fruit by this angle, in radians.
const CAMERA_TILT = 0.5;
const TILT_COS = Math.cos(CAMERA_TILT);
const TILT_SIN = Math.sin(CAMERA_TILT);

const CAP_PATH = "M-9 -68a9 5 0 1 0 18 0a9 5 0 1 0 -18 0Z";
const CROWN_PATH =
  "M-13 -65Q-11 -78 -19 -96L-8 -86L0 -101L8 -86L19 -96Q11 -78 13 -65Q0 -58 -13 -65Z";
const EMPTY_PATH = "M0 0";

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

// Rounding also hides the tiny differences between browsers' trigonometry.
const fixed = (value: number) => value.toFixed(1);
const point = (x: number, y: number) => `${fixed(x)} ${fixed(y)}`;

/** Places a point of a sphere on the screen. Its depth is positive on the visible side. */
function project(latitude: number, longitude: number, radius: number) {
  const x = Math.cos(latitude) * Math.sin(longitude);
  const y = Math.sin(latitude);
  const z = Math.cos(latitude) * Math.cos(longitude);
  return {
    x: x * radius,
    y: -(y * TILT_COS - z * TILT_SIN) * radius,
    depth: y * TILT_SIN + z * TILT_COS,
  };
}

function drawSkin(skin: FruitStyle["skin"], spin: number): string {
  let path = "";

  if (skin.kind === "dots") {
    for (let dot = 0; dot < 70; dot++) {
      // The golden angle spreads the dots evenly.
      const spot = project(Math.asin(1 - (2 * (dot + 0.5)) / 70), spin + dot * 2.39996, 76);
      if (spot.depth > 0.22) path += `M${point(spot.x, spot.y)}h0.1`;
    }
    return path;
  }

  for (let line = 0; line < 6; line++) {
    let drawing = false;
    for (let latitude = skin.from; latitude <= 82; latitude += 8) {
      const swing = ((latitude + 84) / 8) % 2 ? skin.zigzag : -skin.zigzag;
      const longitude = spin + (line * Math.PI) / 3 + swing;
      const spot = project(toRadians(latitude), longitude, skin.radius);
      const visible = spot.depth > 0.06;
      if (visible) path += `${drawing ? "L" : "M"}${point(spot.x, spot.y)}`;
      drawing = visible;
    }
  }
  return path;
}

function drawTop(top: FruitStyle["top"], spin: number): string {
  if (top === "cap") return CAP_PATH;
  if (top === "crown") return CROWN_PATH;

  let path = "";
  for (let corner = 0; corner < 10; corner++) {
    const latitude = toRadians(corner % 2 ? 76 : 44);
    const spot = project(latitude, spin + (corner * Math.PI) / 5, 79);
    path += `${corner ? "L" : "M"}${point(spot.x, spot.y)}`;
  }
  return `${path}Z`;
}

function drawPiece(style: FruitStyle, turn: number, index: number): FruitPiece {
  const orbit = turn + index * THIRD_OF_TURN;
  const spin = turn + index * 0.6;
  const x = ORBIT_RADIUS * Math.sin(orbit);
  const depth = ORBIT_RADIUS * Math.cos(orbit);
  const y = 8 + depth * 0.24 + (1 - style.squash) * 70;
  const scale = 1 + depth / 560;

  return {
    depth,
    transform: `translate(${point(x, y)}) scale(${scale.toFixed(3)} ${(scale * style.squash).toFixed(3)})`,
    skinPath: drawSkin(style.skin, spin),
    topPath: drawTop(style.top, spin),
  };
}

function drawLeaf(x: number, y: number, angle: number, length: number, width: number): string {
  const tipX = x + Math.cos(angle) * length;
  const tipY = y + Math.sin(angle) * length;
  const sideX = -Math.sin(angle) * width;
  const sideY = Math.cos(angle) * width;
  const middleX = (x + tipX) / 2;
  const middleY = (y + tipY) / 2;
  return (
    `M${point(x, y)}Q${point(middleX + sideX, middleY + sideY)} ${point(tipX, tipY)}` +
    `Q${point(middleX - sideX, middleY - sideY)} ${point(x, y)}Z`
  );
}

/** Two long stems with small leaves along both sides. */
function drawSprigs(turn: number) {
  let stemPath = "";
  let leafPath = "";

  for (const { offset, height } of [
    { offset: 0.5, height: 112 },
    { offset: 2.7, height: 92 },
  ]) {
    const reach = 120 * Math.sin(turn + offset);
    const bendX = reach * 0.3;
    const bendY = -50 - height * 0.7;
    const endY = -50 - height;
    stemPath += `M0 -40Q${point(bendX, bendY)} ${point(reach, endY)}`;

    const direction = Math.atan2(-height * 0.8, reach || 1);
    for (let step = 2; step <= 9; step++) {
      // A position along the curve, from 0 to 1.
      const t = step / 9;
      const rest = 1 - t;
      const x = 2 * rest * t * reach * 0.3 + t * t * reach;
      const y = rest * rest * -40 + 2 * rest * t * bendY + t * t * endY;
      leafPath += drawLeaf(x, y, direction - 1.05, 30 - t * 9, 8);
      leafPath += drawLeaf(x, y, direction + 1.05, 30 - t * 9, 8);
    }
  }
  return { stemPath, leafPath };
}

/** Two short stems with one large leaf each. */
function drawLargeLeaves(turn: number) {
  let stemPath = "";
  let leafPath = "";

  for (const offset of [0.5, 2.7]) {
    const side = Math.sin(turn + offset);
    stemPath += `M0 -40L${fixed(side * 12)} -92`;
    leafPath += drawLeaf(
      side * 12,
      -90,
      Math.atan2(-58, 95 * side || 1),
      62 + 44 * Math.abs(side),
      34,
    );
  }
  return { stemPath, leafPath };
}

function drawFoliage(foliage: FruitStyle["foliage"], turn: number) {
  if (foliage === "sprigs") return drawSprigs(turn);
  if (foliage === "leaves") return drawLargeLeaves(turn);
  return { stemPath: EMPTY_PATH, leafPath: EMPTY_PATH };
}

/** Keeps any angle between 0 and 359, so a full turn gives exactly the same drawing. */
export function wrapDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/** Calculates the SVG paths of three pieces of fruit, turned by the given angle. */
export function drawFruit(style: FruitStyle, degrees: number): FruitDrawing {
  const turn = toRadians(wrapDegrees(degrees));

  return {
    pieces: [0, 1, 2]
      .map((index) => drawPiece(style, turn, index))
      .sort((a, b) => a.depth - b.depth),
    ...drawFoliage(style.foliage, turn),
    marker: { x: fixed(178 * Math.sin(turn)), y: fixed(92 + 38 * Math.cos(turn)) },
  };
}
