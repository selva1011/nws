"use client";

import { useEffect, useRef } from "react";
import * as m from "motion/react-m";
import { useReducedMotion, useSpring } from "motion/react";
import { SPRING_TILT, TILT } from "./motion-presets";

// Turns a product photo towards the pointer in 3D, on springs, so the piece
// appears to rotate as the visitor moves across it. It listens on the nearest
// ancestor marked `data-tilt-root` (the whole tile or card), falling back to
// its parent, so hovering the product name turns the photo as well.
//
// Place it inside a positioned, clipping photo stage and put the photo inside
// it. The layer inherits the stage background so `mix-blend-mode: multiply`
// photos still blend into the stage tone (see .tilt-layer in globals.css).
//
// Mouse and pen only; keyboard focus gives a fixed part turn. Off when the
// visitor prefers reduced motion. A single photo can only be turned part of
// the way: see docs/ai-development/motion.md for the full 360° upgrade path.
export default function Tilt({
  children,
  className = "",
  max = TILT.maxDegrees,
}: {
  children: React.ReactNode;
  className?: string;
  /** Largest turn in degrees. */
  max?: number;
}) {
  const layer = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, SPRING_TILT);
  const rotateY = useSpring(0, SPRING_TILT);
  const scale = useSpring(1, SPRING_TILT);

  useEffect(() => {
    const element = layer.current;
    if (!element || reduced) return;
    const root =
      element.closest<HTMLElement>("[data-tilt-root]") ?? element.parentElement;
    if (!root) return;

    const rest = () => {
      rotateX.set(0);
      rotateY.set(0);
      scale.set(1);
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = root.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const across = (event.clientX - box.left) / box.width - 0.5;
      const down = (event.clientY - box.top) / box.height - 0.5;
      rotateY.set(across * 2 * max);
      rotateX.set(-down * max);
      scale.set(TILT.scale);
    };
    const focus = () => {
      let keyboard = false;
      try {
        const active = document.activeElement;
        keyboard =
          !!active && root.contains(active) && active.matches(":focus-visible");
      } catch {
        keyboard = false;
      }
      if (!keyboard) return;
      rotateY.set(-max * 0.6);
      scale.set(TILT.scale);
    };

    root.addEventListener("pointerenter", follow);
    root.addEventListener("pointermove", follow);
    root.addEventListener("pointerleave", rest);
    root.addEventListener("focusin", focus);
    root.addEventListener("focusout", rest);
    return () => {
      root.removeEventListener("pointerenter", follow);
      root.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", rest);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", rest);
      rest();
    };
  }, [max, reduced, rotateX, rotateY, scale]);

  return (
    <m.span
      ref={layer}
      className={`tilt-layer ${className}`.trim()}
      style={{ rotateX, rotateY, scale }}
    >
      {children}
    </m.span>
  );
}
