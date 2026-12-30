import type { Metadata } from "next";
import Link from "next/link";
import SeatingShowcase from "@/components/SeatingShowcase";
import ShowroomSection from "@/components/ShowroomSection";

export const metadata: Metadata = {
  title: "Office Chair Supply, Repair & Spare Parts | NWS Chennai",
  description:
    "Office chair supply, repair and maintenance, spare parts replacement and corporate bulk orders from Node Workspace Solutions in Chennai.",
  alternates: { canonical: "/services" },
};

const services = [
  {
    title: "Office Chair Supply",
    text: "Supply of office seating products for individual and corporate requirements.",
    details:
      "Whether you need one chair for a home desk or seating for a full office, we help you choose from our collection to suit the person, the room and the work.",
    points: [
      "Executive, task, visitor and training chairs, plus lounge seating and sofas",
      "Help with choosing a model for desks, cabins, meeting rooms and reception areas",
      "Tell us the quantity and the models you like, and we’ll confirm price and availability",
    ],
  },
  {
    title: "Chair Repair & Maintenance",
    text: "Repair and servicing of office chairs to maintain their usability and performance.",
    details:
      "A chair that sinks, wobbles or squeaks may not need replacing. Tell us what is wrong and we’ll advise whether a repair makes sense.",
    points: [
      "Common problems: seat height that won’t hold, a tilt that sticks, loose arms or an unsteady base",
      "Servicing for a single chair or for the chairs across an office",
      "Send photos or a short video of the problem on WhatsApp to help us assess it",
    ],
  },
  {
    title: "Spare Parts Replacement",
    text: "Replacement of chair components such as wheels, gas lifts, armrests and mechanisms.",
    details:
      "Replacing one worn part can keep a good chair in use. We’ll check which part suits your chair before you order.",
    points: [
      "Wheels: for chairs that drag, stick or no longer roll smoothly",
      "Gas lifts: for seats that sink or won’t adjust in height",
      "Armrests: for arms that are cracked, loose or worn",
      "Mechanisms: for a tilt or recline that no longer works or locks",
    ],
  },
  {
    title: "Corporate Bulk Orders",
    text: "Seating supply solutions for offices, institutions and commercial establishments.",
    details:
      "Furnishing a new office, adding a team or replacing older chairs? Share the full requirement once and discuss it with one team.",
    points: [
      "For offices, institutions, training centres and other commercial spaces",
      "Combine different chair types for workstations, cabins, meeting rooms and waiting areas",
      "Share quantities, location and your target date, and we’ll confirm pricing and delivery details",
    ],
  },
];

export default function Services() {
  return (
    <>
      <ShowroomSection layout="photo">
        <div className="site-container grid items-center gap-10 py-12 md:grid-cols-[1.1fr_1fr] md:py-16">
          <div className="intro-rise">
            <p className="eyebrow mb-5">Workspace services</p>
            <h1 className="display-title !text-[clamp(44px,5.5vw,74px)]">
              Chairs supplied.
              <br />
              Chairs cared for.
            </h1>
            <p className="copy mt-7">
              New office chairs, repairs, spare parts and bulk orders. One team
              for the seating you need and the seating you already have.
            </p>
            <Link className="button-primary mt-7" href="/quote">
              Tell us what you need
            </Link>
          </div>
          <SeatingShowcase className="h-[320px] md:h-[400px]" />
        </div>
      </ShowroomSection>
      <section className="site-container section-space grid items-start gap-10 md:grid-cols-[.7fr_1.3fr] md:gap-20">
        <div data-reveal="up" className="md:sticky md:top-[calc(var(--header-height)+24px)]">
          <p className="eyebrow mb-4">Our services</p>
          <h2 className="section-title">
            From one chair
            <br />
            to a full office.
          </h2>
          <p className="copy mt-6">
            Choose the service you need and send us the details. Our team will
            confirm availability, price and timing with you.
          </p>
        </div>
        <div data-reveal="up">
          {services.map((service, i) => (
            <details
              key={service.title}
              className="faq-row first:border-t first:border-[var(--color-border)]"
              open={i === 0}
            >
              <summary>{service.title}</summary>
              <p className="copy !text-[var(--color-text)]">{service.text}</p>
              <p className="copy">{service.details}</p>
              <ul className="mt-4 max-w-[60ch] list-disc space-y-2 pl-5 text-[15px] leading-7 text-[var(--color-text-muted)] marker:text-[var(--color-brand)]">
                {service.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link href="/quote" className="text-link mt-4">
                Include this in your enquiry
              </Link>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
