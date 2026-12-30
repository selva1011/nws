"use client";

import { useSearchParams } from "next/navigation";

const methods = [
  {
    key: "email",
    title: "Email our team",
    label: "sales@nwsworkspace.com",
    href: "mailto:sales@nwsworkspace.com",
    className: "break-all",
  },
  {
    key: "phone",
    title: "Give us a call",
    label: "+91 98765 43210",
    href: "tel:+919876543210",
    className: "",
  },
];

// Hook-free so the page can prerender it as the Suspense fallback.
export function ContactMethodsView({
  highlight = null,
}: {
  highlight?: string | null;
}) {
  return methods.map(({ key, title, label, href, className }) => {
    const active = highlight === key;
    return (
      <div
        key={key}
        id={`contact-${key}`}
        // The white and yellow frame is a shadow, so highlighting never moves
        // the neighbouring rows.
        className={`scroll-mt-[30vh] border-t pt-5 ${
          active
            ? "tone-light intro-settle rounded-md border-transparent shadow-[0_0_0_12px_var(--color-page),0_0_0_16px_var(--color-accent)]"
            : "border-[var(--color-border)]"
        }`}
      >
        <h2 className="text-xs text-[var(--color-text-muted)]">{title}</h2>
        <a
          className={`text-link text-lg ${className}`}
          href={href}
          aria-current={active ? "true" : undefined}
        >
          {label}
        </a>
      </div>
    );
  });
}

// The header's Contact menu links here with ?highlight=email or
// ?highlight=phone. The query is used because :target does not update on
// client-side navigation.
export default function ContactMethods() {
  return <ContactMethodsView highlight={useSearchParams().get("highlight")} />;
}
