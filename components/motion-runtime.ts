// Motion runtime: one small DOM engine, started once by MotionProvider, that
// gives the whole site its scroll reveals, entrances and press/hover springs.
// Pages opt in with data attributes, so Server Components stay Server
// Components and nothing is hidden in the server-rendered HTML.
//
//   data-reveal[="up|fade|scale|left|right|slide"]        reveal / entrance
//   data-reveal-delay="120"                                extra delay in ms
//   data-lift[="6"]                                        hover lift in px
//   data-press                                             press spring only
//
// Buttons (.button-primary, .button-secondary) and .filter-chip get the press
// spring automatically; buttons also lift on hover.
//
// Full contract: docs/ai-development/motion.md.
import { spring } from "motion";
import { animate } from "motion/mini";
import {
  DURATION,
  EASE_EMPHASIZED,
  GESTURE,
  SPRING_PRESS,
  SPRING_REVEAL,
  STAGGER,
} from "./motion-presets";

type Keyframes = Parameters<typeof animate>[1];

type Variant = "up" | "fade" | "scale" | "left" | "right" | "slide" | "page";

// A variant that travels (`from`/`to`) arrives on SPRING_REVEAL unless it sets
// `eased`; a fade-only variant uses DURATION.reveal with the emphasised ease.
type Spec = { fade: boolean; from?: string; to?: string; eased?: number };

// `slide` is transform-only: use it for content a click swaps in, so text is
// never caught half transparent (automated contrast checks, quick readers).
const VARIANTS: Record<Variant, Spec> = {
  up: {
    fade: true,
    from: "translateY(72px) scale(0.96)",
    to: "translateY(0px) scale(1)",
  },
  fade: { fade: true },
  scale: { fade: true, from: "scale(0.82)", to: "scale(1)" },
  left: { fade: true, from: "translateX(-64px)", to: "translateX(0px)" },
  right: { fade: true, from: "translateX(64px)", to: "translateX(0px)" },
  slide: { fade: false, from: "translateY(40px)", to: "translateY(0px)" },
  page: {
    fade: true,
    from: "translateY(36px)",
    to: "translateY(0px)",
    eased: DURATION.page,
  },
};

const REVEAL = "[data-reveal]";
const LIFT = ".button-primary, .button-secondary, [data-lift]";
const PRESS =
  ".button-primary, .button-secondary, .filter-chip, [data-press], [data-lift]";

// A reveal starts once this much of the element is on screen: 60% of a short
// element, or a 14% slice of the viewport for a tall one. Elements at the very
// bottom of a page still qualify because they end fully visible.
const THRESHOLDS = Array.from({ length: 21 }, (_, step) => step / 20);

type Runtime = { stop: () => void; enter: (element: HTMLElement) => void };

let runtime: Runtime | null = null;

const noop = () => {};

function supported() {
  return (
    typeof window !== "undefined" &&
    typeof document !== "undefined" &&
    typeof IntersectionObserver === "function" &&
    typeof MutationObserver === "function" &&
    typeof window.matchMedia === "function" &&
    typeof Element !== "undefined" &&
    typeof Element.prototype.animate === "function"
  );
}

/**
 * True when it is safe and wanted to animate: the browser has the Web
 * Animations API and the observers, and the visitor has not asked for reduced
 * motion. Components that animate imperatively (SeatFinder) check this first;
 * it is false in unit tests (jsdom).
 */
export function motionAllowed() {
  return (
    supported() &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

// Seconds until the launch loader (AppLoader) is far enough into its lift for
// motion beneath it to be seen (150ms in, matching --intro-start in
// globals.css), or 0 when there is no loader on this load. --loader-hold must
// be written in milliseconds.
function introRemaining() {
  const root = document.documentElement;
  if (root.dataset.intro === "skip") return 0;
  if (!document.querySelector("[data-app-loader]")) return 0;
  const hold = parseFloat(
    getComputedStyle(root).getPropertyValue("--loader-hold"),
  );
  if (!Number.isFinite(hold)) return 0;
  const painted =
    performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
  return Math.max(0, painted + hold + 150 - performance.now()) / 1000;
}

function specOf(element: HTMLElement): Spec {
  const name = element.dataset.reveal as Variant | undefined;
  return (name && VARIANTS[name]) || VARIANTS.up;
}

function closest(target: EventTarget | null, selector: string) {
  return target instanceof Element
    ? target.closest<HTMLElement>(selector)
    : null;
}

/**
 * Starts the runtime. Safe to call more than once; returns the stop function.
 * Does nothing where the browser lacks the APIs it needs (and in unit tests).
 */
export function startMotionRuntime(): () => void {
  if (runtime) return runtime.stop;
  if (!supported()) return noop;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const seen = new WeakSet<Element>();
  const hidden = new Set<HTMLElement>();
  // Entrances for on-screen content play only once the visitor has acted
  // (click, key press, Back/Forward). Content that merely streams in during
  // the first load is left exactly as rendered.
  let interacted = false;
  const markInteracted = () => {
    interacted = true;
  };

  // ---- Reveals and entrances -------------------------------------------

  // `intro` > 0 means the launch loader is still covering the page: the
  // element plays when the loader lifts, without a fade (text is never left
  // half transparent once the cover is gone).
  const play = (
    element: HTMLElement,
    order: number,
    spec = specOf(element),
    intro = 0,
  ) => {
    hidden.delete(element);
    element.style.opacity = "";
    if (reduce.matches) return;
    const travels = !!spec.from && !!spec.to;
    if (intro > 0 && !travels) return;
    const keyframes: Keyframes = {};
    if (spec.fade && intro <= 0) keyframes.opacity = [0, 1];
    if (spec.from && spec.to) keyframes.transform = [spec.from, spec.to];
    const own = Number(element.dataset.revealDelay);
    const delay =
      intro +
      Math.min(order, STAGGER.maxSteps) * STAGGER.step +
      (Number.isFinite(own) ? own / 1000 : 0);
    const clear = () => {
      element.style.opacity = "";
      element.style.transform = "";
      element.style.willChange = "";
    };
    // Motion writes the final keyframe inline when it finishes; clear it so
    // the element goes back to its stylesheet values (no leftover transform).
    const done = () => {
      clear();
      requestAnimationFrame(clear);
    };
    element.style.willChange = "opacity, transform";
    const timing =
      travels && !spec.eased
        ? { type: spring, ...SPRING_REVEAL, delay }
        : {
            duration: spec.eased ?? DURATION.reveal,
            delay,
            ease: EASE_EMPHASIZED,
          };
    animate(element, keyframes, timing).finished.then(done, done);
  };

  const ready = (entry: IntersectionObserverEntry) => {
    if (!entry.isIntersecting) return false;
    // Taller than four screens: no threshold step may ever be reached.
    if (entry.boundingClientRect.height > window.innerHeight * 4) return true;
    const needed = Math.min(
      entry.boundingClientRect.height * 0.6,
      window.innerHeight * 0.14,
    );
    return entry.intersectionRect.height >= needed - 1;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter(ready)
        .sort(
          (a, b) =>
            a.boundingClientRect.top - b.boundingClientRect.top ||
            a.boundingClientRect.left - b.boundingClientRect.left,
        )
        .forEach((entry, order) => {
          observer.unobserve(entry.target);
          play(entry.target as HTMLElement, order);
        });
    },
    { threshold: THRESHOLDS },
  );

  // Elements below the fold are hidden until they scroll in. Elements already
  // on screen animate in when they are added after the visitor acts (client
  // navigation, filter change, content swap), or, on the first load, when the
  // launch loader lifts (`intro` seconds from now). Otherwise they are left
  // exactly as rendered.
  const register = (
    elements: Iterable<HTMLElement>,
    added: boolean,
    intro = 0,
  ) => {
    if (reduce.matches) return;
    const viewport = window.innerHeight;
    let order = 0;
    for (const element of elements) {
      if (seen.has(element) || !element.isConnected) continue;
      seen.add(element);
      const box = element.getBoundingClientRect();
      if (!box.width && !box.height) continue;
      if (box.top >= viewport - 8) {
        if (specOf(element).fade) {
          element.style.opacity = "0";
          hidden.add(element);
        }
        observer.observe(element);
      } else if (box.bottom > 0 && (added || intro > 0)) {
        play(element, order++, undefined, intro);
      }
    }
  };

  const mutations = new MutationObserver((records) => {
    const found: HTMLElement[] = [];
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches(REVEAL)) found.push(node);
        node
          .querySelectorAll<HTMLElement>(REVEAL)
          .forEach((child) => found.push(child));
      });
    }
    if (found.length) register(found, interacted);
  });

  const showAll = () => {
    if (!reduce.matches) return;
    hidden.forEach((element) => {
      element.style.opacity = "";
    });
    hidden.clear();
  };

  // ---- Hover lift and press springs (delegated) -------------------------

  const gestures = new WeakMap<HTMLElement, { hover: boolean; press: boolean }>();
  let pressed: HTMLElement | null = null;

  const settle = (element: HTMLElement) => {
    const state = gestures.get(element);
    if (!state) return;
    const card = element.hasAttribute("data-lift");
    const custom = Number(element.dataset.lift);
    const lift = !state.hover
      ? 0
      : !card
        ? GESTURE.buttonLift
        : custom > 0
          ? custom
          : GESTURE.cardLift;
    const lifts = element.matches(LIFT);
    const scale = state.press
      ? card
        ? GESTURE.cardPressScale
        : GESTURE.pressScale
      : state.hover && lifts
        ? card
          ? GESTURE.cardHoverScale
          : GESTURE.buttonHoverScale
        : 1;
    const controls = animate(
      element,
      { transform: `translateY(${-lift}px) scale(${scale})` },
      { type: spring, ...SPRING_PRESS },
    );
    if (state.hover || state.press) return;
    controls.finished.then(() => {
      const now = gestures.get(element);
      if (now && !now.hover && !now.press) element.style.transform = "";
    }, noop);
  };

  const update = (
    element: HTMLElement,
    patch: Partial<{ hover: boolean; press: boolean }>,
  ) => {
    const state = gestures.get(element) ?? { hover: false, press: false };
    const next = { ...state, ...patch };
    if (next.hover === state.hover && next.press === state.press) return;
    gestures.set(element, next);
    settle(element);
  };

  const usable = (element: HTMLElement) =>
    !reduce.matches && !element.matches(":disabled, [aria-disabled='true']");

  const inside = (element: HTMLElement, related: EventTarget | null) =>
    related instanceof Node && element.contains(related);

  const over = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const element = closest(event.target, LIFT);
    if (!element || !usable(element) || inside(element, event.relatedTarget))
      return;
    update(element, { hover: true });
  };

  const out = (event: PointerEvent) => {
    const element = closest(event.target, PRESS);
    if (!element || inside(element, event.relatedTarget)) return;
    if (gestures.has(element)) update(element, { hover: false, press: false });
  };

  const down = (event: PointerEvent) => {
    interacted = true;
    if (event.button !== 0) return;
    const element = closest(event.target, PRESS);
    if (!element || !usable(element)) return;
    pressed = element;
    update(element, { press: true });
  };

  const up = () => {
    if (!pressed) return;
    update(pressed, { press: false });
    pressed = null;
  };

  const key = (event: KeyboardEvent) => {
    interacted = true;
    if (event.repeat) return;
    const element = closest(event.target, PRESS);
    if (!element || !usable(element)) return;
    const activates =
      event.key === "Enter" ||
      (event.key === " " && element instanceof HTMLButtonElement);
    if (!activates) return;
    update(element, { press: true });
    window.setTimeout(() => update(element, { press: false }), 140);
  };

  // ---- Start / stop -----------------------------------------------------

  const passive = { passive: true } as const;
  document.addEventListener("pointerover", over, passive);
  document.addEventListener("pointerout", out, passive);
  document.addEventListener("pointerdown", down, passive);
  window.addEventListener("pointerup", up, passive);
  window.addEventListener("pointercancel", up, passive);
  document.addEventListener("keydown", key, passive);
  window.addEventListener("popstate", markInteracted);
  reduce.addEventListener("change", showAll);
  mutations.observe(document.body, { childList: true, subtree: true });
  // Tells the stylesheet that springs own button transforms from here on.
  document.documentElement.dataset.motion = "on";
  register(
    document.querySelectorAll<HTMLElement>(REVEAL),
    false,
    introRemaining(),
  );

  const stop = () => {
    observer.disconnect();
    mutations.disconnect();
    document.removeEventListener("pointerover", over);
    document.removeEventListener("pointerout", out);
    document.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    document.removeEventListener("keydown", key);
    window.removeEventListener("popstate", markInteracted);
    reduce.removeEventListener("change", showAll);
    hidden.forEach((element) => {
      element.style.opacity = "";
    });
    hidden.clear();
    delete document.documentElement.dataset.motion;
    runtime = null;
  };

  runtime = { stop, enter: (element) => play(element, 0, VARIANTS.page) };
  return stop;
}

/**
 * Fades and lifts the page content in after a client-side navigation between
 * top-level sections. Called by MotionProvider; a no-op until the runtime runs.
 */
export function playPageEnter() {
  const main = document.getElementById("main-content");
  if (main && runtime) runtime.enter(main);
}
