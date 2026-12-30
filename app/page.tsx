import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Parallax from "@/components/Parallax";
import ProductCard from "@/components/ProductCard";
import SeatFinder from "@/components/SeatFinder";
import Tilt from "@/components/Tilt";
import { PRODUCTS } from "./products/catalogue";

export const metadata: Metadata = {
  title: "Office Chairs & Workspace Furniture in Chennai | NWS",
  description:
    "Find a seat for your kind of work. Explore NWS office chairs by category and plan your workspace with Node Workspace Solutions in Chennai.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Your workday. Better seated. | NWS",
    description:
      "Office seating for individual spaces and growing teams in Chennai.",
    url: "/",
    images: ["/images/showroom-hero.png"],
  },
};

export default function Home() {
  const categories = [
    { name: "Task", label: "Everyday focus", image: "OSLO-MB.jpeg" },
    { name: "Executive", label: "Space to think", image: "BUTTERFLY-HB.jpeg" },
    { name: "Visitor", label: "A warm welcome", image: "8024-D Visitor.jpeg" },
    {
      name: "Training",
      label: "Shared learning",
      image: "FLIPTRAININGCHAIR-WITHPADWITHOUTWHEEL-SIDE.JPEG",
    },
    { name: "Sofa", label: "A softer setting", image: "METRO_SOFA.jpeg" },
  ];
  const featured = ["butterfly-hb", "805-mesh", "oslo-mb", "metro-sofa"].map(
    (slug) => PRODUCTS.find((product) => product.slug === slug)!,
  );
  return (
    <>
      <section>
        {/* The picture is the whole hero. The page keeps a top-level heading
            for assistive technology and search engines. */}
        <h1 className="sr-only">
          Office Chairs & Workspace Furniture in Chennai
        </h1>
        {/* Full-bleed hero. Phones show it as a 4:3 banner, cropped just before
            the third small chair; from md it fills the first screen below the
            sticky header. Portrait screens crop sideways onto the large chair;
            landscape screens centre the picture. At lg the card sits over the
            empty floor at the bottom right, aligned to the page container. */}
        <div className="relative">
          <Parallax className="relative aspect-[4/3] max-h-[calc(100svh-var(--header-height))] w-full overflow-hidden md:aspect-auto md:h-[calc(100svh-var(--header-height))] md:max-h-none md:min-h-[420px]">
            <Image
              src="/images/showroom-hero.png"
              alt="Showroom display of office chairs on white plinths against a blue wall with a yellow sweep"
              fill
              preload
              sizes="100vw"
              className="intro-settle object-cover object-left md:object-[20%_50%] landscape:object-center"
            />
          </Parallax>
          <div className="site-container lg:absolute lg:inset-x-0 lg:bottom-6 lg:flex lg:justify-end">
            <div
              className="intro-rise mt-3 flex items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-page)]/95 p-4 backdrop-blur-sm sm:max-w-sm lg:mt-0 lg:w-[320px]"
              style={{ "--intro-delay": "250ms" } as React.CSSProperties}
            >
              <div>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Supply, repair, spare parts and bulk orders
                </p>
                <Link
                  href="/services"
                  className="mt-1 block text-sm font-semibold hover:text-[var(--color-brand)]"
                >
                  See our services <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--color-accent)] text-[var(--color-on-accent)]"
              >
                ↗
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="site-container section-space !pt-10 md:!pt-16">
        <div
          data-reveal="up"
          className="mb-9 flex flex-wrap items-end justify-between gap-5"
        >
          <h2 className="section-title">A seat for every setting.</h2>
          <Link href="/products" className="text-link">
            View the whole collection
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/products?type=${category.name}`}
              data-lift
              data-tilt-root
              className="group"
            >
              {/* The link lifts, so the reveal sits on the blocks inside it
                  (the two must not share an element). */}
              <div
                data-reveal="up"
                className="product-stage relative aspect-[.9] overflow-hidden rounded-xl"
              >
                <Tilt>
                  <Image
                    src={`/product-display/${category.image}`}
                    alt={`${category.name} seating`}
                    fill
                    sizes="(max-width: 639px) 44vw, (max-width: 1023px) 30vw, 250px"
                    className="object-contain object-bottom px-[12%] pb-[8%] pt-[12%] transition-transform duration-200 group-hover:-translate-y-[3px] group-focus-visible:-translate-y-[3px] motion-reduce:!translate-y-0"
                  />
                </Tilt>
              </div>
              <div
                data-reveal="up"
                className="mt-4 flex items-center justify-between gap-2"
              >
                <h3 className="text-base font-semibold group-hover:text-[var(--color-brand)]">
                  {category.name === "Sofa"
                    ? "Lounge & sofas"
                    : `${category.name} chairs`}
                </h3>
                <span aria-hidden="true" className="text-[var(--color-brand)]">
                  ↗
                </span>
              </div>
              <p
                data-reveal="up"
                className="mt-1 text-xs text-[var(--color-text-muted)]"
              >
                {category.label}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <SeatFinder />
      <section className="site-container section-space">
        <div
          data-reveal="up"
          className="mb-9 flex flex-wrap items-end justify-between gap-5"
        >
          <div>
            <p className="eyebrow mb-4">Meet the collection</p>
            <h2 className="section-title">Worth a closer look.</h2>
          </div>
          <Link href="/products" className="text-link">
            Explore all models
          </Link>
        </div>
        {/* Phones use the same two columns and photo shape as "A seat for every
            setting". The tiles are direct grid children with no item of their own to
            mark, so the row fades in as one block (fade only: tiles are never
            transformed). */}
        <div
          data-reveal="fade"
          className="grid grid-cols-2 gap-4 max-sm:[&_.tile-stage]:aspect-[.9] sm:gap-5 lg:grid-cols-4"
        >
          {featured.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              sizes="(max-width: 1023px) 45vw, 320px"
            />
          ))}
        </div>
      </section>
      <section className="site-container pb-16 md:pb-24">
        <div
          data-reveal="scale"
          className="grid overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] md:grid-cols-2"
        >
          <div className="relative min-h-[310px]">
            <Image
              src="/images/lounge-collection.png"
              alt="Upholstered chairs in grey, blue, yellow, charcoal and tan on a lit display stage"
              fill
              sizes="(max-width: 767px) 90vw, 660px"
              className="object-cover object-center"
            />
          </div>
          <div className="flex flex-col items-start justify-center p-7 md:p-14">
            <p className="eyebrow">Thinking beyond one chair?</p>
            <h2 className="section-title mt-4">
              Big plans.
              <br />A thoughtful start.
            </h2>
            <p className="copy mt-6">
              A new office, a growing team or a space ready for a refresh. Bring
              us your ideas, your quantities and your questions.
            </p>
            <Link href="/quote" className="button-primary mt-7">
              Plan a workspace enquiry
            </Link>
          </div>
        </div>
      </section>
      <section className="site-container grid gap-3 pb-12 md:grid-cols-[1fr_1.3fr] md:gap-20 md:pb-28">
        <div data-reveal="up">
          <p className="eyebrow mb-2 md:mb-4">Before you choose</p>
          <h2 className="section-title">
            A few good <br className="hidden md:inline" />
            questions.
          </h2>
          <Link href="/contact" className="text-link mt-1 md:mt-6">
            Have another question?
          </Link>
        </div>
        <div>
          {[
            [
              "Where should I start?",
              "Choose the setting first: a desk, a meeting space, a reception area or a training room. Use the seating finder above, then browse models by category in the collection.",
            ],
            [
              "Can I enquire about seating for a whole team?",
              "Yes. Include your seating quantity, the spaces you are furnishing and any preferred models in your enquiry. You can send it on WhatsApp or by email from the planning page.",
            ],
            [
              "Where can I find prices and dimensions?",
              "Prices, dimensions, materials, configuration options and availability need to be confirmed with the NWS team for your chosen model. Product pages show the catalogue information currently available.",
            ],
            [
              "How do I send an enquiry?",
              "Select a product and choose Enquire about this chair, or use Plan your seating. The form opens WhatsApp with your details filled in, ready for you to send. You can also send it by email, copy it or call the team.",
            ],
          ].map(([question, answer]) => (
            <details key={question} data-reveal="up" className="faq-row max-md:py-3 max-md:[&>p]:mt-2 max-md:[&>p]:leading-6 max-md:[&>summary]:text-base">
              <summary>{question}</summary>
              <p className="copy text-sm">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
