"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { spring } from "motion";
import { animate } from "motion/mini";
import Tilt from "./Tilt";
import { EASE_EMPHASIZED, EASE_STANDARD } from "./motion-presets";
import { motionAllowed } from "./motion-runtime";

const spaces = [
  {
    label: "My desk",
    category: "Task",
    title: "A place to settle into your day.",
    copy: "Start with task seating for your desk. Compare medium-back and mesh styles, then ask about the fit and adjustments of your preferred model.",
    image: "/product-display/OSLO-MB.jpeg",
    secondary: "Executive",
  },
  {
    label: "A team workspace",
    category: "Task",
    title: "Different people. One considered space.",
    copy: "Build your shortlist around the desks your team uses. Share quantities and the way your space works when you enquire.",
    image: "/product-display/805-MESH.JPEG",
    secondary: "Executive",
  },
  {
    label: "A welcome area",
    category: "Visitor",
    title: "Make a good first seat.",
    copy: "Explore visitor chairs for meetings and reception, or sofas for a more relaxed waiting area. Confirm dimensions before planning your layout.",
    image: "/product-display/8024-D Visitor.jpeg",
    secondary: "Sofa",
  },
  {
    label: "A learning space",
    category: "Training",
    title: "Room for the next good idea.",
    copy: "Explore training chairs with and without writing pads. Start with the format that suits your room and ask about the practical details.",
    image: "/product-display/FLIPTRAININGCHAIR-WITHPADWITHOUTWHEEL-SIDE.JPEG",
    secondary: "Visitor",
  },
];

// ---- The switch -----------------------------------------------------------
// Choosing a space swaps the chair on the stage: the selection pill glides to
// the chip, the old chair drifts a short way and is gone almost as soon as it
// moves, and the new one drifts in from the other side, appearing as it comes
// to rest. The floor disc under them dips and springs back, and the new text
// rises into place behind a mask.
//
// A moving chair must never reach the edge of the white arch: a solid chair
// cut off where the white meets the blue band looks broken. So the travel is
// short and each photo is transparent at the far end of it.
//
// React only renders the end state (pressed chip, visible photo, new text).
// The movement is added before paint with Motion's `animate` and sits behind
// motionAllowed(), so with reduced motion, without the Web Animations API and
// in unit tests the switch is the plain instant swap. Durations are seconds.

type Controls = ReturnType<typeof animate>;

const GLIDE = { type: spring, stiffness: 380, damping: 28 };
/** Share of the stage width a chair drifts; keeps it clear of the arch edge. */
const DRIFT = 0.14;
/** Degrees a chair leans about its feet at the far end of the drift. */
const LEAN = 3;
/** The old chair is hidden before its movement ends. */
const LEAVE = { duration: 0.32, ease: EASE_STANDARD };
const LEAVE_FADE = { duration: 0.2, ease: "easeOut" as const };
/** The new chair starts while the last of the old one fades, so the stage is
    never left empty and the two only overlap when both are faint. */
const ENTER_DELAY = 0.12;
const ENTER = { duration: 0.75, ease: EASE_EMPHASIZED };
const ENTER_FADE = { duration: 0.32, ease: "easeOut" as const };
const TEXT_IN = { duration: 0.6, ease: EASE_EMPHASIZED };
const TEXT_STAGGER = 0.08;
/** Ends a little past its target and settles back. */
const EASE_BACK_OUT: [number, number, number, number] = [0.34, 1.56, 0.64, 1];

/** A photo `x` px from its mark, leaning `lean` degrees about its feet. */
const pose = (x: number, lean: number) =>
  `translateX(${x}px) rotate(${lean}deg)`;

/** What is still animating on each element, so the next switch can take over. */
const running = new WeakMap<HTMLElement, Controls[]>();

/** Drops an element's animations; it falls back to its own styles at once. */
function halt(element: HTMLElement) {
  running.get(element)?.forEach((controls) => controls.cancel());
  running.delete(element);
}

/** Removes what an animation left inline, so the stylesheet applies again. */
function tidy(element: HTMLElement) {
  element.style.transform = "";
  element.style.opacity = "";
  element.style.visibility = "";
}

/**
 * Remembers an element's animations and tidies up when the last one ends
 * (Motion writes the final keyframe inline). Animations a newer switch has
 * replaced never report back, and the check ignores them if they do.
 */
function track(element: HTMLElement, controls: Controls[], keepEnd = false) {
  running.set(element, controls);
  const done = () => {
    if (running.get(element) !== controls) return;
    running.delete(element);
    if (!keepEnd) tidy(element);
  };
  Promise.all(controls.map((control) => control.finished)).then(done, done);
}

/**
 * Puts the pill behind the selected chip, then lets it show the selection
 * (`data-glide`, which turns the chip's own selected fill off in CSS). Chips
 * wrap onto several rows on phones, so both axes are measured; offsets are
 * layout values, so the press spring on a chip does not skew them.
 */
function seatGlider(group: HTMLElement, pill: HTMLElement, animated: boolean) {
  const gliding = group.dataset.glide === "on";
  if (!gliding && !motionAllowed()) return;
  const chip = group.querySelector<HTMLElement>('[aria-pressed="true"]');
  // Not laid out (hidden ancestor): the resize observer seats it once it is.
  if (!chip || !chip.offsetWidth) return;
  const box = {
    transform: `translate(${chip.offsetLeft}px, ${chip.offsetTop}px)`,
    width: `${chip.offsetWidth}px`,
    height: `${chip.offsetHeight}px`,
  };
  if (gliding && animated) {
    // One target each: Motion starts from wherever the pill is now.
    track(pill, [animate(pill, box, GLIDE)], true);
    return;
  }
  halt(pill);
  pill.style.transform = box.transform;
  pill.style.width = box.width;
  pill.style.height = box.height;
  group.dataset.glide = "on";
}

// `side` is the edge a photo comes from or leaves by: 1 is the right, -1 the
// left. A photo still moving from the last switch (a quick second click)
// starts from `null`, where it is now, instead of jumping.

function driftIn(photo: HTMLElement, side: number, travel: number) {
  const moving = running.has(photo);
  const delay = moving ? 0 : ENTER_DELAY;
  photo.style.visibility = "";
  track(photo, [
    animate(
      photo,
      {
        transform: [
          moving ? null : pose(side * travel, side * LEAN),
          pose(0, 0),
        ],
      },
      { ...ENTER, delay },
    ),
    animate(
      photo,
      { opacity: [moving ? null : 0, 1] },
      { ...ENTER_FADE, delay },
    ),
  ]);
}

function driftOut(photo: HTMLElement, side: number, travel: number) {
  const moving = running.has(photo);
  // React has just hidden it; keep it on the stage until it has faded. `tidy`
  // removes this when the exit ends, and the photo is hidden again.
  photo.style.visibility = "visible";
  track(photo, [
    animate(
      photo,
      {
        transform: [
          moving ? null : pose(0, 0),
          pose(side * travel, side * LEAN),
        ],
      },
      LEAVE,
    ),
    animate(photo, { opacity: [moving ? null : 1, 0] }, LEAVE_FADE),
  ]);
}

/**
 * Transform only: result text is never shown partly transparent. The title and
 * the paragraph rise their own height inside a clipping mask; the links row,
 * which is not clipped so focus rings stay whole, rises a short way.
 */
function riseIn(block: HTMLElement, order: number) {
  const from = block.dataset.swap === "mask" ? "105%" : "24px";
  track(block, [
    animate(
      block,
      { transform: [`translateY(${from})`, "translateY(0px)"] },
      { ...TEXT_IN, delay: order * TEXT_STAGGER },
    ),
  ]);
}

/**
 * The floor disc draws in as the old chair leaves, then springs back out,
 * slightly past its size, as the new one lands. `null` starts it from where
 * it is, so a second click mid-pulse does not make it jump.
 */
function pulse(disc: HTMLElement) {
  track(disc, [
    animate(
      disc,
      { transform: [null, "scale(0.35)", "scale(1)"] },
      {
        duration: 0.8,
        times: [0, 0.25, 1],
        ease: [EASE_STANDARD, EASE_BACK_OUT],
      },
    ),
  ]);
}

/**
 * Holds a slot at the height of its longest text, at any width: every option
 * is laid out invisibly in the same grid cell as the live one. Without it the
 * page below jumps on each choice on phones, where the text wraps to a
 * different number of lines. The text is drawn by CSS from `data-text`, so the
 * page source and assistive technology only get the current suggestion.
 */
const SIZER = "invisible col-start-1 row-start-1";
const SIZER_TEXT = "before:content-[attr(data-text)]";

const exploreLabel = (category: string) =>
  `Explore ${category.toLowerCase()} seating`;
const alsoLabel = (category: string) => `Also explore ${category.toLowerCase()}`;

export default function SeatFinder() {
  const [selected, setSelected] = useState(0);
  const space = spaces[selected];
  const chips = useRef<HTMLDivElement>(null);
  const glider = useRef<HTMLSpanElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLSpanElement>(null);
  const previous = useRef(selected);

  // Before paint, so the first frame after a click is the start of the switch.
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = selected;
    const changed = from !== selected;
    const allowed = motionAllowed();
    const group = chips.current;
    const pill = glider.current;
    if (group && pill) seatGlider(group, pill, allowed && changed);
    // First render, or no motion: what React rendered is the whole switch.
    if (!allowed || !changed) return;

    // A chip further right brings everything in from the right, and back.
    const side = selected > from ? 1 : -1;
    const arch = stage.current;
    if (arch) {
      const travel = Math.round(arch.offsetWidth * DRIFT);
      arch.querySelectorAll<HTMLImageElement>("img").forEach((photo, index) => {
        if (index === selected) driftIn(photo, side, travel);
        else if (index === from) driftOut(photo, -side, travel);
        else if (running.has(photo)) {
          // Still leaving from a switch before the last one: off at once.
          halt(photo);
          tidy(photo);
        }
      });
    }
    result.current
      ?.querySelectorAll<HTMLElement>("[data-swap]")
      .forEach(riseIn);
    if (floor.current) pulse(floor.current);
  }, [selected]);

  // Keeps the pill on its chip when the chips reflow (resize, rotation, text
  // zoom, or the bolder selected label re-wrapping a row mid-glide). A glide
  // in flight is re-aimed; otherwise the pill is re-seated without moving.
  useEffect(() => {
    const group = chips.current;
    const pill = glider.current;
    if (!group || !pill || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      seatGlider(group, pill, running.has(pill)),
    );
    observer.observe(group);
    group
      .querySelectorAll(".filter-chip")
      .forEach((chip) => observer.observe(chip));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="seat-finder"
      className="tone-brand scroll-mt-28 overflow-x-clip section-space"
    >
      {/* Phones: choices, then the chair right under them so a tap is seen to
          change it, then the text. Desktop: text on the left, chair right. */}
      <div className="site-container grid grid-cols-1 gap-y-5 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-20 lg:gap-y-9">
        <div>
          <p data-reveal="up" className="eyebrow">
            A little help choosing
          </p>
          <h2 data-reveal="up" className="section-title mt-3 max-w-lg lg:mt-4">
            Where will your
            <br />
            next chair go?
          </h2>
          <div
            ref={chips}
            className="relative mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:mt-8"
            role="group"
            aria-label="Choose your workspace"
          >
            {/* Selection pill. It has no size until the effect seats it, so
                without motion the chip's own selected style shows instead.
                While it is in use the chips above it are see-through (their
                fill is the band's own colour anyway), so the pill is seen
                travelling instead of being covered until it arrives. */}
            <span ref={glider} aria-hidden="true" className="chip-glider" />
            {spaces.map((item, index) => (
              <button
                key={item.label}
                className="filter-chip relative z-[1] max-sm:min-h-11 max-sm:justify-center max-sm:px-2 [[data-glide]_&:not(:hover)]:bg-transparent"
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div
          ref={stage}
          data-reveal="up"
          data-tilt-root
          className="product-stage tone-light relative h-[250px] overflow-hidden rounded-[120px_120px_16px_16px] !bg-[var(--color-page)] sm:h-[360px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto lg:min-h-[430px]"
        >
          <Tilt>
            {/* Floor disc: its centre line is where the chairs' feet meet the
                floor (the photos are cropped to the feet; the stage padding,
                20px on phones and 32px above, is the gap to its edge). Always
                shown; it pulses when the choice changes. */}
            <span
              ref={floor}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-[2px] mx-auto h-9 w-[220px] bg-[radial-gradient(closest-side,var(--color-accent)_45%,transparent)] opacity-80 sm:bottom-[10px] sm:h-11 sm:w-[340px]"
            />
            {/* All four photos stay stacked on the stage so the old and new
                chair can be on it together; only the chosen one is shown and
                named. The others load lazily with it, ready to come in. They
                lean about their feet, hence the bottom origin. */}
            {spaces.map((item, index) => (
              <Image
                key={item.image}
                src={item.image}
                alt={index === selected ? `${item.category} seating example` : ""}
                aria-hidden={index === selected ? undefined : true}
                fill
                sizes="(max-width: 1023px) 90vw, 520px"
                className={`origin-bottom object-contain p-5 sm:p-8 ${
                  index === selected ? "" : "invisible"
                }`}
              />
            ))}
          </Tilt>
        </div>
        {/* The live region stays mounted so the change is announced. Its three
            slots keep a constant height (see SIZER) and their content is
            updated in place, then raised by the effect (no fade). */}
        <div
          ref={result}
          aria-live="polite"
          aria-atomic="true"
          className="lg:col-start-1 lg:row-start-2"
        >
          <div className="grid grid-cols-1 overflow-clip">
            {spaces.map((item) => (
              <span
                key={item.label}
                aria-hidden="true"
                data-text={item.title}
                className={`${SIZER} ${SIZER_TEXT} text-xl font-medium tracking-tight`}
              />
            ))}
            <h3
              data-swap="mask"
              className="col-start-1 row-start-1 text-xl font-medium tracking-tight"
            >
              {space.title}
            </h3>
          </div>
          <div className="mt-2 grid grid-cols-1 overflow-clip lg:mt-4">
            {spaces.map((item) => (
              <span
                key={item.label}
                aria-hidden="true"
                data-text={item.copy}
                className={`${SIZER} ${SIZER_TEXT} copy max-sm:leading-[1.65]`}
              />
            ))}
            <p
              data-swap="mask"
              className="copy col-start-1 row-start-1 max-sm:leading-[1.65]"
            >
              {space.copy}
            </p>
          </div>
          <div className="mt-5 grid grid-cols-1 lg:mt-7">
            {spaces.map((item) => (
              <span
                key={item.label}
                aria-hidden="true"
                className={`${SIZER} flex flex-wrap items-center gap-x-5 gap-y-2`}
              >
                <span
                  data-text={exploreLabel(item.category)}
                  className={`button-primary ${SIZER_TEXT}`}
                />
                <span
                  data-text={alsoLabel(item.secondary)}
                  className={`text-link ${SIZER_TEXT}`}
                />
              </span>
            ))}
            <div
              data-swap="rise"
              className="col-start-1 row-start-1 flex flex-wrap items-center gap-x-5 gap-y-2 self-start"
            >
              <Link
                href={`/products?type=${space.category}`}
                className="button-primary"
              >
                {exploreLabel(space.category)}
              </Link>
              <Link
                className="text-link"
                href={`/products?type=${space.secondary}`}
              >
                {alsoLabel(space.secondary)}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
