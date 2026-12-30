import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SeatingShowcase from "@/components/SeatingShowcase";

const active = () =>
  [...document.querySelectorAll("[data-position]")].findIndex(
    (piece) => piece.getAttribute("data-position") === "active",
  );
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("SeatingShowcase", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("shows the next piece every three seconds and returns to the first", () => {
    render(<SeatingShowcase />);
    expect(active()).toBe(0);
    wait(3000);
    expect(active()).toBe(1);
    wait(6000);
    expect(active()).toBe(0);
  });

  it("can be paused and resumed", () => {
    render(<SeatingShowcase />);
    fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
    wait(9000);
    expect(active()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Play slideshow" }));
    wait(3000);
    expect(active()).toBe(1);
  });

  it("starts paused when the visitor prefers reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    }));
    render(<SeatingShowcase />);
    wait(9000);
    expect(active()).toBe(0);
    expect(screen.getByRole("button", { name: "Play slideshow" })).toBeTruthy();
  });
});
