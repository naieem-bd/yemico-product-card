"use client";

import { type PointerEvent, useEffect, useId, useRef, useState } from "react";
import { drawFruit, wrapDegrees } from "@/features/products/drawFruit";
import type { FruitStyle } from "@/features/products/fruitStyles";

const START_ANGLE = 57;
const DEGREES_PER_PIXEL = 0.9;

type Viewer360Props = {
  productName: string;
  fruit: FruitStyle;
};

/** Keeps the angle to itself, so turning one fruit renders nothing else. */
export function Viewer360({ productName, fruit }: Viewer360Props) {
  const [angle, setAngle] = useState(START_ANGLE);
  // The newest angle, which can be ahead of the rendered one until the next frame.
  const latestAngleRef = useRef(START_ANGLE);
  const sliderRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<number | null>(null);
  const dragRef = useRef<{ startX: number; startAngle: number } | null>(null);

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    },
    [],
  );

  function turnTo(degrees: number) {
    latestAngleRef.current = Math.round(wrapDegrees(degrees)) % 360;
    frameRef.current ??= requestAnimationFrame(() => {
      frameRef.current = null;
      setAngle(latestAngleRef.current);
      // Follows a drag on the image. React does not control the slider, because it would reset the
      // thumb until this frame runs, and a second key press would then start from the old value.
      if (sliderRef.current) sliderRef.current.value = String(latestAngleRef.current);
    });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    // Keeps the drag going when the pointer leaves the image.
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startAngle: latestAngleRef.current };
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const { startX, startAngle } = dragRef.current;
    turnTo(startAngle + (event.clientX - startX) * DEGREES_PER_PIXEL);
  }

  function endDrag() {
    dragRef.current = null;
  }

  return (
    <>
      {/* pan-y leaves vertical swipes to the browser, so the page still scrolls. */}
      <div
        className="absolute inset-0 cursor-grab touch-pan-y select-none"
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <FruitImage label={`${productName}, three pieces`} fruit={fruit} angle={angle} />
      </div>
      <label className="absolute inset-x-3.5 bottom-0 flex h-11 items-center gap-2.5 text-sm leading-[1.45] font-semibold text-leaf">
        <span>360°</span>
        {/* autoComplete: Firefox would otherwise restore an old position after a reload. */}
        <input
          ref={sliderRef}
          type="range"
          min={0}
          max={359}
          defaultValue={START_ANGLE}
          onChange={(event) => turnTo(event.target.valueAsNumber)}
          aria-label={`Turn ${productName}`}
          aria-valuetext={`${angle} degrees`}
          autoComplete="off"
          className="h-11 min-w-0 flex-1 cursor-pointer accent-leaf focus-visible:-outline-offset-3"
        />
      </label>
    </>
  );
}

function FruitImage({ label, fruit, angle }: { label: string; fruit: FruitStyle; angle: number }) {
  const gradientId = useId();
  const { pieces, stemPath, leafPath, marker } = drawFruit(fruit, angle);

  return (
    <svg
      viewBox="-200 -190 400 335"
      role="img"
      aria-label={label}
      className="absolute top-2 left-0 h-48 w-full"
    >
      <defs>
        <radialGradient id={gradientId} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor={fruit.light} />
          <stop offset="0.45" stopColor={fruit.mid} />
          <stop offset="1" stopColor={fruit.dark} />
        </radialGradient>
      </defs>
      <ellipse
        cx="0"
        cy="92"
        rx="178"
        ry="38"
        fill="none"
        className="stroke-leaf"
        strokeWidth="2"
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      <ellipse cx="0" cy="94" rx="128" ry="22" fill="#DDE8CB" />
      <path d={stemPath} fill="none" stroke="#5C7A2A" strokeWidth="3" strokeLinecap="round" />
      <path d={leafPath} fill="#2F7F3E" />
      {pieces.map((piece, position) => (
        <g key={position} transform={piece.transform}>
          <circle r="78" fill={`url(#${gradientId})`} />
          <path
            d={piece.skinPath}
            fill="none"
            stroke={fruit.lineColor}
            strokeWidth={fruit.lineWidth}
            strokeOpacity={fruit.lineOpacity}
            strokeLinecap="round"
          />
          <path d={piece.topPath} fill={fruit.topColor} />
        </g>
      ))}
      <circle cx={marker.x} cy={marker.y} r="8" className="fill-leaf" />
    </svg>
  );
}
