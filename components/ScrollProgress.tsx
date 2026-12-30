"use client";

import * as m from "motion/react-m";
import { useReducedMotion, useScroll, useSpring } from "motion/react";
import { SPRING_SCROLL } from "./motion-presets";

// Reading-progress bar pinned to the top of the viewport. Decorative: hidden
// from assistive technology and never intercepts pointer events.
export default function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, SPRING_SCROLL);
  return (
    <m.div
      aria-hidden="true"
      className="scroll-progress"
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  );
}
