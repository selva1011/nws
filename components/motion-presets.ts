// Shared motion tokens. One place for timing so every animation on the site
// feels like it belongs to the same system. Durations are in seconds (Motion's
// unit); the CSS equivalents live in app/globals.css (--motion-*, --ease-*).

/** Standard ease: quick start, soft landing. Matches --ease-standard. */
export const EASE_STANDARD: [number, number, number, number] = [
  0.2, 0.8, 0.2, 1,
];

/** Emphasised ease for entrances. Matches --ease-emphasized. */
export const EASE_EMPHASIZED: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export const DURATION = {
  /** Content swapped in by a click (finder result, review panel). */
  swap: 0.5,
  /** Page content after a client-side navigation. */
  page: 0.6,
  /** Fade-only reveals (catalogue tiles). Reveals that travel use
      SPRING_REVEAL instead. */
  reveal: 0.9,
  /** Seating pieces taking turns on the services hero. */
  showcase: 0.9,
  /** Mobile menu: circle opening, closing, and a section unfolding. */
  menuOpen: 0.7,
  menuClose: 0.45,
  menuSection: 0.5,
} as const;

/** Delay between neighbours revealed together, and the most steps applied. */
export const STAGGER = { step: 0.1, maxSteps: 8 } as const;

/** Anything that travels into place (reveals, entrances, swaps): arrives
    with a small overshoot and settles. */
export const SPRING_REVEAL = { stiffness: 120, damping: 14, mass: 1 } as const;

/** Buttons, chips and cards: quick, with a visible bounce. */
export const SPRING_PRESS = { stiffness: 420, damping: 18, mass: 0.8 } as const;

/** Product photo turning towards the pointer: looser, settles with a sway. */
export const SPRING_TILT = { stiffness: 150, damping: 12, mass: 0.7 } as const;

/** Header cards, mobile menu rows and the menu button: lively, short settle. */
export const SPRING_MENU = {
  type: "spring",
  stiffness: 320,
  damping: 24,
  mass: 0.9,
} as const;

/** Scroll progress bar: follows the page without jitter. */
export const SPRING_SCROLL = {
  stiffness: 160,
  damping: 28,
  restDelta: 0.001,
} as const;

/** Hover and press amounts for the delegated gestures in motion-runtime.ts. */
export const GESTURE = {
  /** Default lift in px for buttons. */
  buttonLift: 4,
  /** Default lift in px for elements marked data-lift. */
  cardLift: 10,
  /** Scale while a button is hovered. */
  buttonHoverScale: 1.04,
  /** Scale while a card marked data-lift is hovered. */
  cardHoverScale: 1.02,
  /** Scale while a button or chip is pressed. */
  pressScale: 0.93,
  /** Scale while a card marked data-lift is pressed. */
  cardPressScale: 0.97,
} as const;

/** Product tilt: largest turn in degrees and the hover zoom. The viewing
    distance is the CSS variable --tilt-perspective in app/globals.css. */
export const TILT = { maxDegrees: 28, scale: 1.12 } as const;
