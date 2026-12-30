"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { LazyMotion, MotionConfig } from "motion/react";
import ScrollProgress from "./ScrollProgress";
import { playPageEnter, startMotionRuntime } from "./motion-runtime";

// The animation engine for `m` components loads after the first paint.
const loadFeatures = () =>
  import("./motion-features").then((module) => module.default);

// Site-wide motion: rendered once, from app/layout.tsx.
//  - LazyMotion (strict): `m` components only, engine code-split.
//  - MotionConfig: honours the visitor's reduced-motion setting.
//  - Motion runtime: scroll reveals, entrances, hover/press springs.
//  - Page entrance on client navigation to a top-level page in another
//    section. Arriving on a product page (from the catalogue or the home
//    page) is left to the shared-element view transition on the photo.
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const segments = usePathname().split("/").filter(Boolean);
  const section = segments[0] ?? "";
  const topLevel = segments.length <= 1;
  const previous = useRef(section);

  useEffect(() => startMotionRuntime(), []);

  useLayoutEffect(() => {
    if (previous.current === section) return;
    previous.current = section;
    if (topLevel) playPageEnter();
  }, [section, topLevel]);

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        {children}
        <ScrollProgress />
      </MotionConfig>
    </LazyMotion>
  );
}
