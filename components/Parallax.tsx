"use client";

import { useRef } from "react";
import * as m from "motion/react-m";
import { useReducedMotion, useScroll, useTransform } from "motion/react";

// Scroll-linked depth for a hero photo: as the frame scrolls away the photo
// drifts down and zooms slightly, so it appears to sit behind the page.
// The frame must clip (overflow hidden) and be positioned; the photo fills
// the moving layer (use next/image with `fill`).
export default function Parallax({
  children,
  className = "",
  distance = 140,
  zoom = 1.18,
}: {
  children: React.ReactNode;
  className?: string;
  /** How far the photo drifts, in px, by the time the frame has scrolled away. */
  distance?: number;
  /** Scale reached by the time the frame has scrolled away. */
  zoom?: number;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, zoom]);
  return (
    <div ref={frame} className={className}>
      <m.div
        className="parallax-layer"
        style={{ y: reduced ? 0 : y, scale: reduced ? 1 : scale }}
      >
        {children}
      </m.div>
    </div>
  );
}
