import Link from "next/link";
import { ORDERS_CONTACT, SALES_CONTACT, whatsappHref } from "./contact-details";
import PhoneNumber from "./PhoneNumber";

const footerLink = "hover:text-[var(--color-brand)]";

const linkList = "mt-4 text-sm text-[var(--color-text-muted)]";

export default function Footer() {
  return (
    <footer className="tone-navy border-t-4 border-[var(--color-accent)]">
      <div className="site-container">
        <div
          data-reveal="slide"
          className="flex flex-col gap-5 border-b border-[var(--color-border)] py-7 sm:py-8"
        >
          <h2 className="text-[clamp(20px,2.2vw,28px)] font-medium leading-tight tracking-[-.03em]">
            Make room for a better workday.
          </h2>
          {/* Phones only: from sm up the sticky header shows this same action. */}
          <Link
            href="/quote"
            className="button-primary shrink-0 self-start sm:hidden"
          >
            Let’s plan your seating <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="grid gap-x-12 gap-y-8 py-9 sm:grid-cols-2 sm:gap-y-10 sm:py-12 lg:grid-cols-[1.3fr_1.2fr_auto] lg:gap-x-24">
          <div data-reveal="slide" className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label="Node Workspace Solutions home"
              className={`inline-block text-lg font-bold tracking-[-0.02em] ${footerLink}`}
            >
              Node Workspace Solutions
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--color-text-muted)]">
              Office seating for individual spaces, growing teams and everything
              in between.
            </p>
            <p className="mt-4 text-xs text-[var(--color-text-muted)]">
              Chennai, Tamil Nadu, India
            </p>
          </div>
          <nav aria-label="Footer collections" data-reveal="slide">
            <h3 className="text-sm font-semibold">Find your seat</h3>
            <ul className={`${linkList} grid grid-cols-2 gap-x-8 gap-y-2`}>
              {["Executive", "Task", "Visitor", "Training", "Sofa"].map(
                (cat) => (
                  <li key={cat}>
                    <Link
                      href={`/products?type=${cat}`}
                      className={`inline-block py-1 ${footerLink}`}
                    >
                      {cat === "Sofa" ? "Lounge & sofas" : `${cat} chairs`}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div data-reveal="slide">
            <h3 className="text-sm font-semibold">Start a conversation</h3>
            <address
              className={`${linkList} flex flex-col items-start gap-y-2 not-italic`}
            >
              <a
                href="mailto:sales@nwsworkspace.com"
                className={`inline-block break-all py-1 ${footerLink}`}
              >
                sales@nwsworkspace.com
              </a>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block py-1 ${footerLink}`}
              >
                Chat on WhatsApp
              </a>
              {[SALES_CONTACT, ORDERS_CONTACT].map(({ name, role, phone, tel }) => (
                <a
                  key={tel}
                  href={tel}
                  className={`inline-block py-1 ${footerLink}`}
                >
                  <span className="block text-lg font-bold leading-snug text-[var(--color-brand)]">
                    {name}
                  </span>
                  <span className="block font-medium">{role}</span>
                  <span className="block text-base">
                    <PhoneNumber phone={phone} />
                  </span>
                </a>
              ))}
            </address>
          </div>
        </div>
        {/* Bottom space keeps the last line clear of the WhatsApp button. */}
        <div className="flex flex-col justify-between gap-1 border-t border-[var(--color-border)] pb-20 pt-5 text-xs text-[var(--color-text-muted)] sm:flex-row">
          <span>© {new Date().getFullYear()} Node Workspace Solutions</span>
          <span>A space for your kind of work.</span>
        </div>
      </div>
    </footer>
  );
}
