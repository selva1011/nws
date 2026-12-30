"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import NavPanel, { type PanelKey } from "./NavPanels";
import { DURATION, EASE_EMPHASIZED, SPRING_MENU } from "./motion-presets";

const links: { label: string; href: string; panel?: PanelKey }[] = [
  { label: "Seating", href: "/products", panel: "seating" },
  { label: "Workspace services", href: "/services" },
  { label: "Contact", href: "/contact", panel: "contact" },
];

// Short delays: crossing the bar does not flash a card open, and a diagonal
// move from a link to its card does not close it.
const OPEN_DELAY = 100;
const CLOSE_DELAY = 200;
// Tailwind's lg breakpoint, where the menu gives way to the full navigation.
const DESKTOP_WIDTH = 1024;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  );
}

// Mobile menu button: its word rolls from "Menu" to "Close" while its
// office chair comes apart and its four strokes reassemble as two corners
// pointing inwards ("shrink back"). Both drawings need the same four strokes
// in the same order, or the path cannot morph.
const CHAIR =
  "M5.5 2.5L7.5 13M7.5 13L19 13M13.25 13L13.25 21M8 21L18.5 21";
const SHRINK = "M14 2.5L14 10M14 10L21.5 10M10 14L10 21.5M2.5 14L10 14";

function MenuButtonFace({ open }: { open: boolean }) {
  const reduced = useReducedMotion();
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[22px] w-[22px] overflow-visible"
      >
        <m.path
          initial={false}
          animate={{ d: open ? SHRINK : CHAIR }}
          transition={reduced ? { duration: 0 } : SPRING_MENU}
        />
      </svg>
      <span
        aria-hidden="true"
        className="block h-5 overflow-hidden text-left leading-5"
      >
        <m.span
          initial={false}
          animate={{ y: open ? -20 : 0 }}
          transition={SPRING_MENU}
          className="block"
        >
          <span className="block">Menu</span>
          <span className="block">Close</span>
        </m.span>
      </span>
    </>
  );
}

// Plus that folds into a minus when its section opens.
function ExpandMark({ open }: { open: boolean }) {
  const bar =
    "absolute left-0 top-1/2 -mt-[1.5px] h-[3px] w-full rounded-full bg-[var(--color-accent)]";
  return (
    <m.span
      aria-hidden="true"
      initial={false}
      animate={{ rotate: open ? 180 : 0 }}
      transition={SPRING_MENU}
      className="relative block h-5 w-5 shrink-0"
    >
      <span className={bar} />
      <m.span
        initial={false}
        animate={{ rotate: open ? 0 : 90 }}
        transition={SPRING_MENU}
        className={bar}
      />
    </m.span>
  );
}

export default function Header() {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  // Full-screen menu (below lg). It opens as a circle growing out of the
  // button: `origin` is the button's centre and the circle's final radius.
  const [origin, setOrigin] = useState({ x: 0, y: 0, radius: 0 });
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [section, setSection] = useState<PanelKey | null>(null);
  const open = menuPath === pathname;
  const trigger = useRef<HTMLButtonElement>(null);
  const lastStop = useRef<HTMLAnchorElement>(null);

  // Floating cards (lg and up).
  const [panel, setPanel] = useState<PanelKey | null>(null);
  const header = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovering = useRef(false);
  // Blue highlight that glides to the navigation item being pointed at or focused.
  const [spot, setSpot] = useState<{
    href: string;
    x: number;
    width: number;
  } | null>(null);

  function moveSpot(item: HTMLElement, href: string) {
    setSpot({ href, x: item.offsetLeft, width: item.offsetWidth });
  }

  function showPanel(next: PanelKey | null) {
    clearTimeout(timer.current);
    setPanel(next);
  }

  function enterItem(event: PointerEvent, next: PanelKey) {
    if (event.pointerType === "touch") return;
    hovering.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPanel(next), OPEN_DELAY);
  }

  function leaveItem(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    hovering.current = false;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPanel(null), CLOSE_DELAY);
  }

  function toggleMenu() {
    if (open) {
      setMenuPath(null);
      return;
    }
    const button = trigger.current?.getBoundingClientRect();
    const bar = header.current?.getBoundingClientRect();
    if (button && bar) {
      setOrigin({
        x: button.left + button.width / 2,
        // Measured from the menu's top edge, which sits under the bar.
        y: button.top + button.height / 2 - bar.bottom,
        // The screen diagonal still covers everything after a rotation.
        radius: Math.hypot(window.innerWidth, window.innerHeight) * 1.1,
      });
    }
    setSection(null);
    setMenuPath(pathname);
  }

  const circle = (radius: number) =>
    `circle(${radius}px at ${origin.x}px ${origin.y}px)`;
  // MotionConfig already stops transforms for reduced motion; the circle and
  // the section height are not transforms, so they are made instant here.
  const instant = { duration: 0 };

  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape works even when the card was opened by hover and focus is
  // elsewhere; a press outside the header closes a card opened by touch.
  useEffect(() => {
    if (!panel) return;
    function close() {
      clearTimeout(timer.current);
      setPanel(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const content = document.getElementById(`${panel}-panel`);
      if (content?.contains(document.activeElement)) {
        document.getElementById(`${panel}-panel-toggle`)?.focus();
      }
      close();
    }
    function onPointerDown(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [panel]);

  // While the menu is open: focus moves between the button and the menu that
  // covers the page, the page behind does not scroll, and Escape or growing past the breakpoint closes it.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuPath(null);
        trigger.current?.focus();
      } else if (event.key === "Tab") {
        const from = event.shiftKey ? trigger.current : lastStop.current;
        const to = event.shiftKey ? lastStop.current : trigger.current;
        if (document.activeElement === from) {
          event.preventDefault();
          to?.focus();
        }
      }
    }
    function onResize() {
      if (window.innerWidth >= DESKTOP_WIDTH) setMenuPath(null);
    }
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      root.style.overflow = overflow;
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <header
        ref={header}
        className="site-header sticky top-0 z-50 border-b border-[var(--color-border)] bg-white/95 backdrop-blur-md"
      >
        {/* From lg: equal side columns keep the navigation truly centred. */}
        <div className="site-container flex h-[var(--header-height)] items-center justify-between gap-5 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            aria-label="Node Workspace Solutions home"
            onClick={() => setMenuPath(null)}
            className="py-2 text-[15px] font-bold leading-tight tracking-[-0.02em] text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] sm:text-base lg:justify-self-start lg:whitespace-nowrap lg:text-lg lg:tracking-[-0.03em] xl:text-xl"
          >
            Node Workspace Solutions
          </Link>
          <nav
            aria-label="Main navigation"
            className="relative hidden h-full px-1 lg:block"
            onPointerLeave={() => setSpot(null)}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 -mt-[26px] h-[52px] rounded-xl bg-[var(--color-surface)]"
            />
            <AnimatePresence>
              {spot && (
                <m.span
                  key="spot"
                  aria-hidden="true"
                  initial={{ x: spot.x, width: spot.width, scale: 0.8 }}
                  animate={{ x: spot.x, width: spot.width, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.16 } }}
                  transition={reduced ? { duration: 0 } : SPRING_MENU}
                  className="absolute left-0 top-1/2 -mt-[22px] block h-11 rounded-lg bg-[var(--color-selected)]"
                />
              )}
            </AnimatePresence>
            <ul className="flex h-full">
              {links.map(({ label, href, panel: key }) => {
                const page = pathname.startsWith(href) ? "page" : undefined;
                const lit = spot?.href === href;
                const tone = lit
                  ? "text-[var(--color-on-selected)]"
                  : page
                    ? "text-[var(--color-brand)]"
                    : "";
                return (
                  // Full-height items with no gaps, so the pointer never leaves
                  // one on its way down to the card.
                  <li
                    key={href}
                    className={`relative flex h-full items-center pl-5 ${key ? "pr-3" : "pr-5"}`}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "touch") return;
                      moveSpot(event.currentTarget, href);
                      if (key) enterItem(event, key);
                    }}
                    onPointerLeave={key ? leaveItem : undefined}
                    onFocus={(event) => moveSpot(event.currentTarget, href)}
                    onBlur={(event) => {
                      const next = event.relatedTarget;
                      if (event.currentTarget.contains(next)) return;
                      // Between items the highlight glides; it only goes when
                      // focus leaves the navigation.
                      const list = event.currentTarget.parentElement;
                      if (!hovering.current && !list?.contains(next)) {
                        setSpot(null);
                      }
                      if (key && next) showPanel(null);
                    }}
                  >
                    {page && (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-1/2 -mt-[22px] h-11 rounded-lg bg-[var(--color-page)] shadow-[0_2px_8px_-3px_var(--color-text-muted)] transition-opacity ${lit ? "opacity-0" : ""}`}
                      />
                    )}
                    <Link
                      href={href}
                      onClick={() => showPanel(null)}
                      aria-current={page}
                      className={`relative py-3 text-[15px] tracking-[-0.01em] transition-colors ${page ? "font-semibold" : "font-medium"} ${tone}`}
                    >
                      {label}
                    </Link>
                    {key && (
                      <>
                        <button
                          id={`${key}-panel-toggle`}
                          type="button"
                          aria-label={`${label} menu`}
                          aria-expanded={panel === key}
                          aria-controls={`${key}-panel`}
                          onClick={() =>
                            // Hover has already opened it for a mouse, so a
                            // click must not close it again.
                            showPanel(
                              panel === key && !hovering.current ? null : key,
                            )
                          }
                          className={`relative ml-0.5 grid h-8 w-6 place-items-center rounded transition-colors ${tone}`}
                        >
                          <Chevron open={panel === key} />
                        </button>
                        {/* The transparent top padding is the gap between the
                            bar and the card; it keeps the hover alive. */}
                        <div
                          id={`${key}-panel`}
                          className={`absolute left-1/2 top-full -translate-x-1/2 pt-3 ${key === "seating" ? "w-[440px]" : "w-[300px]"} ${panel === key ? "" : "pointer-events-none"}`}
                        >
                          <AnimatePresence>
                            {panel === key && (
                              <m.div
                                initial={{ opacity: 0, y: -12, scale: 0.94 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{
                                  opacity: 0,
                                  y: -8,
                                  scale: 0.97,
                                  transition: { duration: 0.14 },
                                }}
                                transition={SPRING_MENU}
                                className={`origin-top rounded-2xl border border-[var(--color-border)] bg-[var(--color-page)] shadow-[0_24px_48px_-20px_var(--color-text-muted)] ${key === "seating" ? "p-5" : "p-3"}`}
                              >
                                <NavPanel
                                  panel={key}
                                  layout="card"
                                  onNavigate={() => showPanel(null)}
                                />
                              </m.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <Link
            href="/quote"
            onClick={() => setMenuPath(null)}
            className="button-primary hidden sm:ml-auto sm:inline-flex lg:ml-0 lg:justify-self-end"
          >
            Plan your seating <span aria-hidden="true">↗</span>
          </Link>
          <button
            ref={trigger}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={toggleMenu}
            data-press
            className="flex h-12 shrink-0 items-center gap-2.5 rounded-lg bg-[var(--color-selected)] px-4 text-sm font-semibold text-[var(--color-on-selected)] transition-colors duration-[var(--motion-section)] aria-expanded:bg-[var(--color-accent)] aria-expanded:text-[var(--color-on-accent)] lg:hidden"
          >
            <MenuButtonFace open={open} />
          </button>
        </div>
      </header>

      {/* Outside <header>: its backdrop filter would trap fixed children. The
          bar stays above the menu, so the button is always in reach. */}
      <AnimatePresence>
        {open && (
          <m.div
            key="menu"
            initial={{ clipPath: circle(0) }}
            animate={{ clipPath: circle(origin.radius) }}
            exit={{
              clipPath: circle(0),
              transition: reduced
                ? instant
                : { duration: DURATION.menuClose, ease: EASE_EMPHASIZED },
            }}
            transition={
              reduced
                ? instant
                : { duration: DURATION.menuOpen, ease: EASE_EMPHASIZED }
            }
            className="tone-brand fixed inset-x-0 bottom-0 top-[var(--header-height)] z-40 flex flex-col lg:hidden"
          >
            <nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              <ul className="site-container py-3">
                {links.map(({ label, href, panel: key }, order) => {
                  const page = pathname.startsWith(href) ? "page" : undefined;
                  const row = `flex w-full items-center justify-between gap-4 py-5 text-left text-[clamp(26px,8vw,40px)] font-semibold leading-tight tracking-[-0.04em] ${page ? "text-[var(--color-brand)]" : ""}`;
                  return (
                    <m.li
                      key={href}
                      initial={{ y: 64 }}
                      animate={{
                        y: 0,
                        transition: { ...SPRING_MENU, delay: 0.06 + order * 0.07 },
                      }}
                      className="border-b border-[var(--color-border)]"
                    >
                      {key ? (
                        <>
                          <button
                            type="button"
                            aria-current={page}
                            aria-expanded={section === key}
                            aria-controls={`${key}-section`}
                            onClick={() =>
                              setSection(section === key ? null : key)
                            }
                            className={row}
                          >
                            {label}
                            <ExpandMark open={section === key} />
                          </button>
                          <AnimatePresence initial={false}>
                            {section === key && (
                              <m.div
                                id={`${key}-section`}
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                transition={
                                  reduced
                                    ? instant
                                    : {
                                        duration: DURATION.menuSection,
                                        ease: EASE_EMPHASIZED,
                                      }
                                }
                                // Room for focus rings inside the clip.
                                className="-mx-2 overflow-hidden px-2"
                              >
                                <div className="pb-6 pt-1">
                                  <NavPanel
                                    panel={key}
                                    layout="menu"
                                    onNavigate={() => setMenuPath(null)}
                                  />
                                </div>
                              </m.div>
                            )}
                          </AnimatePresence>
                        </>
                      ) : (
                        <Link
                          href={href}
                          onClick={() => setMenuPath(null)}
                          aria-current={page}
                          className={row}
                        >
                          {label}
                        </Link>
                      )}
                    </m.li>
                  );
                })}
              </ul>
            </nav>
            <m.div
              initial={{ y: 96 }}
              animate={{ y: 0, transition: { ...SPRING_MENU, delay: 0.24 } }}
              className="site-container shrink-0 pb-[max(20px,env(safe-area-inset-bottom))] pt-4"
            >
              <Link
                ref={lastStop}
                href="/quote"
                onClick={() => setMenuPath(null)}
                className="button-primary w-full"
              >
                Plan your seating
              </Link>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
