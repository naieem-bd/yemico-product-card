import { act, fireEvent, render, screen } from "@testing-library/react";
import { Profiler } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Viewer360 } from "@/features/products/components/Viewer360";
import { getFruitStyle } from "@/features/products/fruitStyles";

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom has no pointer capture.
  Element.prototype.setPointerCapture = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
});

const viewer = (name: string) => (
  <Viewer360 productName={name} fruit={getFruitStyle(name.toLowerCase())} />
);
const image = (name: string) => screen.getByRole("img", { name: `${name}, three pieces` });
const slider = (name: string) =>
  screen.getByRole<HTMLInputElement>("slider", { name: `Turn ${name}` });
const nextFrame = () => act(() => vi.advanceTimersToNextFrame());

it("turns the fruit with the slider", () => {
  render(viewer("Orange"));
  const before = image("Orange").innerHTML;
  expect(slider("Orange")).toHaveValue("57");

  fireEvent.change(slider("Orange"), { target: { value: "200" } });
  nextFrame();

  expect(slider("Orange")).toHaveValue("200");
  expect(slider("Orange")).toHaveAttribute("aria-valuetext", "200 degrees");
  expect(image("Orange").innerHTML).not.toBe(before);
});

it("keeps every key press when two arrive in one frame", () => {
  render(viewer("Orange"));

  // An arrow key steps from the value the slider has at that moment.
  for (let press = 0; press < 2; press++) {
    const value = slider("Orange").valueAsNumber + 1;
    fireEvent.change(slider("Orange"), { target: { value } });
  }
  nextFrame();

  expect(slider("Orange")).toHaveValue("59");
});

it("turns with a drag, wraps around and stops on release", () => {
  render(viewer("Orange"));

  fireEvent.pointerDown(image("Orange"), { clientX: 100, isPrimary: true, button: 0 });
  fireEvent.pointerMove(image("Orange"), { clientX: 200 });
  nextFrame();
  expect(slider("Orange")).toHaveValue("147");

  fireEvent.pointerMove(image("Orange"), { clientX: 0 });
  nextFrame();
  expect(slider("Orange")).toHaveValue("327");

  fireEvent.pointerUp(image("Orange"));
  fireEvent.pointerMove(image("Orange"), { clientX: 50 });
  nextFrame();
  expect(slider("Orange")).toHaveValue("327");
});

it("stops when the browser takes the gesture over to scroll", () => {
  render(viewer("Orange"));

  fireEvent.pointerDown(image("Orange"), { clientX: 100, isPrimary: true, button: 0 });
  fireEvent.pointerCancel(image("Orange"));
  fireEvent.pointerMove(image("Orange"), { clientX: 200 });
  nextFrame();

  expect(slider("Orange")).toHaveValue("57");
});

it("ignores the right mouse button", () => {
  render(viewer("Orange"));

  fireEvent.pointerDown(image("Orange"), { clientX: 100, isPrimary: true, button: 2 });
  fireEvent.pointerMove(image("Orange"), { clientX: 200 });
  nextFrame();

  expect(slider("Orange")).toHaveValue("57");
});

it("renders once per frame, and leaves other viewers alone", () => {
  const orangeRendered = vi.fn();
  const tomatoRendered = vi.fn();
  render(
    <>
      <Profiler id="orange" onRender={orangeRendered}>
        {viewer("Orange")}
      </Profiler>
      <Profiler id="tomato" onRender={tomatoRendered}>
        {viewer("Tomato")}
      </Profiler>
    </>,
  );
  orangeRendered.mockClear();
  tomatoRendered.mockClear();

  fireEvent.pointerDown(image("Orange"), { clientX: 100, isPrimary: true, button: 0 });
  fireEvent.pointerMove(image("Orange"), { clientX: 120 });
  fireEvent.pointerMove(image("Orange"), { clientX: 140 });
  nextFrame();

  expect(slider("Orange")).toHaveValue("93");
  expect(orangeRendered).toHaveBeenCalledOnce();
  expect(tomatoRendered).not.toHaveBeenCalled();
});

it("gives every drawing its own gradient", () => {
  const { container } = render(
    <>
      {viewer("Orange")}
      {viewer("Orange")}
    </>,
  );

  const ids = [...container.querySelectorAll("radialGradient")].map(({ id }) => id);

  expect(new Set(ids).size).toBe(2);
});
