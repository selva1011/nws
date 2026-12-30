"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { SPRING_MENU } from "./motion-presets";

// Contents of the header's Seating and Contact menus, shared by the desktop
// floating card and the full-screen mobile menu. Categories mirror CATEGORIES
// in app/products/catalogue.ts; they are listed here so the header does not
// ship the whole catalogue to every page. Each one is shown by a real product
// photo from that category.
export type PanelKey = "seating" | "contact";
type Layout = "card" | "menu";

const PHOTOS = "/product-display/";

const categories = [
  { type: "Executive", label: "Executive chairs", photo: "OSLO-HB.jpeg" },
  { type: "Task", label: "Task chairs", photo: "ECCO-MB.jpeg" },
  { type: "Visitor", label: "Visitor chairs", photo: "804-VC.JPEG" },
  {
    type: "Sofa",
    label: "Lounge & sofas",
    photo: "Visitor 3 Seater Sofa.jpg.jpeg",
  },
  {
    type: "Training",
    label: "Training chairs",
    photo: "FLIPTRAININGCHAIR-WITHPADWITHOUTWHEEL-SIDE.JPEG",
  },
];

// The contact page highlights the method named in ?highlight=.
const methods: { label: string; href: string; icon: ReactNode }[] = [
  {
    label: "sales@nwsworkspace.com",
    href: "/contact?highlight=email#contact-email",
    icon: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="3" />
        <path d="m3 7 7.9 5.6a2 2 0 0 0 2.2 0L21 7" />
      </>
    ),
  },
  {
    label: "+91 98765 43210",
    href: "/contact?highlight=phone#contact-phone",
    icon: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    ),
  },
];

// Items land one after another. Transform only: text is never half
// transparent while it arrives (see docs/ai-development/motion.md).
function Arriving({ order, children }: { order: number; children: ReactNode }) {
  return (
    <m.li
      initial={{ y: 28, scale: 0.86 }}
      animate={{
        y: 0,
        scale: 1,
        transition: { ...SPRING_MENU, delay: order * 0.04 },
      }}
    >
      {children}
    </m.li>
  );
}

function Photo({ file, className = "" }: { file: string; className?: string }) {
  return (
    <span className={`relative block ${className}`}>
      <Image
        src={PHOTOS + file}
        alt=""
        fill
        sizes="128px"
        className="object-contain"
      />
    </span>
  );
}

function SeatingTiles({
  layout,
  onNavigate,
}: {
  layout: Layout;
  onNavigate: () => void;
}) {
  const tile = "group block rounded-xl text-center text-[13px] font-medium";
  const stage =
    "tone-light product-stage mb-2 block aspect-square overflow-hidden rounded-xl p-2.5";
  const name = `block leading-tight ${layout === "card" ? "transition-colors group-hover:text-[var(--color-brand)]" : ""}`;
  return (
    <ul
      className={`grid grid-cols-3 gap-x-3 gap-y-4 ${layout === "menu" ? "sm:grid-cols-6" : ""}`}
    >
      {categories.map(({ type, label, photo }, order) => (
        <Arriving key={type} order={order}>
          <Link
            href={`/products?type=${type}`}
            onClick={onNavigate}
            data-press
            className={tile}
          >
            <span className={stage}>
              <Photo
                file={photo}
                className="h-full transition-transform duration-[var(--motion-content)] group-hover:scale-110"
              />
            </span>
            <span className={name}>{label}</span>
          </Link>
        </Arriving>
      ))}
      <Arriving order={categories.length}>
        <Link
          href="/products"
          onClick={onNavigate}
          data-press
          className={tile}
        >
          <span className={stage}>
            <span className="grid h-full grid-cols-2 grid-rows-2 gap-1.5 transition-transform duration-[var(--motion-content)] group-hover:scale-110">
              {categories.slice(0, 4).map(({ type, photo }) => (
                <Photo key={type} file={photo} />
              ))}
            </span>
          </span>
          <span className={name}>All seating</span>
        </Link>
      </Arriving>
    </ul>
  );
}

function ContactMethodLinks({
  layout,
  onNavigate,
}: {
  layout: Layout;
  onNavigate: () => void;
}) {
  return (
    <ul className="grid gap-1">
      {methods.map(({ label, href, icon }, order) => (
        <Arriving key={href} order={order}>
          <Link
            href={href}
            onClick={onNavigate}
            data-press
            className={`flex items-center gap-3 rounded-xl font-medium ${
              layout === "card"
                ? "p-2 text-sm transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-brand)]"
                : "py-2 text-[17px]"
            }`}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[var(--color-accent)] text-[var(--color-on-accent)]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                {icon}
              </svg>
            </span>
            {label}
          </Link>
        </Arriving>
      ))}
    </ul>
  );
}

export default function NavPanel({
  panel,
  ...rest
}: {
  panel: PanelKey;
  layout: Layout;
  onNavigate: () => void;
}) {
  return panel === "seating" ? (
    <SeatingTiles {...rest} />
  ) : (
    <ContactMethodLinks {...rest} />
  );
}
