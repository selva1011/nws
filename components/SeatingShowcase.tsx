"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import * as m from "motion/react-m";
import { DURATION, EASE_EMPHASIZED } from "./motion-presets";

const pieces = [
  "/images/seating-cutouts/sofa.webp",
  "/images/seating-cutouts/chair.webp",
  "/images/seating-cutouts/executive-chair.webp",
];

const HOLD_MS = 3000;

// The piece on show, the one that just left and the one waiting to come in.
const positions = {
  active: { opacity: 1, x: 0, scale: 1 },
  left: { opacity: 0, x: -72, scale: 0.92 },
  waiting: { opacity: 0, x: 72, scale: 0.92 },
};

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia?.(query);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
};
const prefersStill = () => window.matchMedia?.(query).matches ?? false;

// Seating cutouts that take turns on the services hero. All pieces stay
// mounted, so the next photo is loaded before it is needed and the outgoing
// and incoming pieces overlap. It moves by itself, so it can be paused; it
// starts paused for visitors who prefer reduced motion. The button is
// hidden at the client's request and shows only on keyboard focus; it hangs 40px
// below the pieces, so the section needs at least that much bottom padding.
export default function SeatingShowcase({
  className = "",
}: {
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const still = useSyncExternalStore(subscribe, prefersStill, () => false);
  const playing = choice ?? !still;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % pieces.length),
      HOLD_MS,
    );
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <div className={`relative ${className}`}>
      <div
        role="img"
        aria-label="NWS seating: a three-seat sofa, a visitor chair and an executive chair"
        className="absolute inset-0"
      >
        {pieces.map((src, i) => {
          const position =
            i === index
              ? "active"
              : i === (index + pieces.length - 1) % pieces.length
                ? "left"
                : "waiting";
          return (
            <m.div
              key={src}
              data-position={position}
              className="absolute inset-0"
              initial={false}
              animate={positions[position]}
              transition={{ duration: DURATION.showcase, ease: EASE_EMPHASIZED }}
            >
              <Image
                src={src}
                alt=""
                fill
                preload={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(max-width: 767px) 90vw, 600px"
                className="object-contain object-bottom"
              />
            </m.div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setChoice(!playing)}
        aria-label={playing ? "Pause slideshow" : "Play slideshow"}
        className="pointer-events-none absolute -bottom-10 right-0 grid md:-bottom-12 h-10 w-10 place-items-center rounded-lg bg-[var(--color-surface)] text-[var(--color-text)] opacity-0 hover:bg-[var(--color-raised)] focus-visible:pointer-events-auto focus-visible:opacity-100"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">
          {playing ? (
            <path d="M4 3h3v10H4zM9 3h3v10H9z" />
          ) : (
            <path d="M5 3l8 5-8 5z" />
          )}
        </svg>
      </button>
    </div>
  );
}
