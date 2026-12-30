"use client";

import { useSearchParams } from "next/navigation";
import {
  ORDERS_CONTACT,
  SALES_CONTACT,
  whatsappHref,
} from "@/components/contact-details";
import PhoneNumber, { PhoneGlyph } from "@/components/PhoneNumber";
import { WhatsAppIcon } from "@/components/WhatsAppButton";

const methods = [
  {
    key: "phone",
    role: SALES_CONTACT.role,
    name: SALES_CONTACT.name,
    label: <PhoneNumber phone={SALES_CONTACT.phone} />,
    href: SALES_CONTACT.tel,
    whatsapp: true,
  },
  {
    key: "orders",
    role: ORDERS_CONTACT.role,
    name: ORDERS_CONTACT.name,
    label: <PhoneNumber phone={ORDERS_CONTACT.phone} />,
    href: ORDERS_CONTACT.tel,
  },
  {
    key: "email",
    role: "Email our team",
    label: "sales@nwsworkspace.com",
    href: "mailto:sales@nwsworkspace.com",
  },
];

// Icon only where the column is narrow: phones, and lg to xl beside the form.
const action = "!gap-1.5 !px-0 max-sm:w-11 lg:max-xl:!w-11";
const actionLabel = "max-sm:hidden lg:max-xl:hidden";

// Hook-free so the page can prerender it as the Suspense fallback.
export function ContactMethodsView({
  highlight = null,
}: {
  highlight?: string | null;
}) {
  return (
    <div className="tone-light divide-y divide-[var(--color-border)] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-text)]">
      {methods.map(({ key, role, name, label, href, whatsapp }) => {
        const active = highlight === key;
        return (
          <div
            key={key}
            id={`contact-${key}`}
            // The highlight is a fill and an inset bar, so rows never move.
            className={`flex scroll-mt-[30vh] items-center justify-between gap-3 px-4 py-4 sm:px-6 ${
              active
                ? "bg-[var(--color-surface)] shadow-[inset_5px_0_0_var(--color-accent)]"
                : ""
            }`}
          >
            <div className="min-w-0">
              <h2>
                {name && (
                  <span className="block text-[20px] font-bold leading-tight tracking-[-0.02em] text-[var(--color-brand)] sm:text-[22px]">
                    {name}
                  </span>
                )}
                <span className="mt-0.5 block text-sm text-[var(--color-text-muted)]">
                  {role}
                </span>
              </h2>
              <a
                className={`text-link !py-1 !text-base !text-[var(--color-text)] hover:!text-[var(--color-brand)] ${name ? "" : "break-all"}`}
                href={href}
                aria-current={active ? "true" : undefined}
              >
                {label}
              </a>
            </div>
            {/* Call is last, so it lines up between the two people. */}
            {name && (
              <div className="flex shrink-0 gap-2">
                {whatsapp && (
                  <a
                    className={`button-primary ${action} sm:w-[120px]`}
                    href={whatsappHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${name}`}
                  >
                    <WhatsAppIcon />
                    <span className={actionLabel}>WhatsApp</span>
                  </a>
                )}
                <a
                  className={`button-primary ${action} sm:w-[88px]`}
                  href={href}
                  aria-label={`Call ${name}`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 shrink-0"
                  >
                    <PhoneGlyph />
                  </svg>
                  <span className={actionLabel}>Call</span>
                </a>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// The header's Contact menu links here with ?highlight=email,
// ?highlight=phone or ?highlight=orders. The query is used because :target does not update on
// client-side navigation.
export default function ContactMethods() {
  return <ContactMethodsView highlight={useSearchParams().get("highlight")} />;
}
