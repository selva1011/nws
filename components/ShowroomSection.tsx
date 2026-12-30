import type { ReactNode } from "react";

// Blue section with a yellow sweep, drawn after the client's showroom pictures.
// Yellow and the lighter blues stay clear of the white text: right of the text
// column when the content is side by side, below the text when it is stacked.
//   form:  two columns from lg (contact, quote)
//   photo: two columns from md with a wider text column (services)
const layouts = {
  form: {
    field:
      "lg:bg-[linear-gradient(100deg,var(--color-surface),var(--color-page)_45%,var(--color-border))]",
    stacked: "lg:hidden",
    columns: "hidden lg:block",
    sweep: undefined,
  },
  photo: {
    field:
      "md:bg-[linear-gradient(100deg,var(--color-surface),var(--color-page)_45%,var(--color-border))]",
    stacked: "md:hidden",
    columns: "hidden md:block",
    sweep: "translate(10 0)",
  },
};

export default function ShowroomSection({
  layout = "form",
  children,
}: {
  layout?: keyof typeof layouts;
  children: ReactNode;
}) {
  const { field, stacked, columns, sweep } = layouts[layout];
  // Clip sideways only, and with `clip`: `hidden` would stop sticky columns.
  return (
    <section
      className={`tone-azure relative isolate overflow-x-clip bg-[linear-gradient(180deg,var(--color-surface),var(--color-page)_45%,var(--color-border))] ${field}`}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <svg
          className={`h-full w-full ${stacked}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M0 30C30 34 60 22 100 8V34C64 40 34 48 0 44Z"
            fill="var(--color-surface)"
            opacity=".45"
          />
          <path
            d="M0 78C30 75 62 70 100 58V100H0Z"
            fill="var(--color-accent)"
          />
          <path
            d="M0 92C36 92 70 87 100 78V100H0Z"
            fill="var(--color-surface)"
          />
        </svg>
        <svg
          className={`h-full w-full ${columns}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M0 70C18 88 34 78 48 52C60 28 70 8 84 0H60C46 6 38 30 28 46C18 62 8 66 0 58Z"
            fill="var(--color-surface)"
            opacity=".45"
          />
          <g transform={sweep}>
            <path
              d="M44 100C45 74 50 46 60 26C67 12 76 4 86 0H100V10C88 16 80 30 75 50C71 68 70 84 71 100Z"
              fill="var(--color-accent)"
            />
            <path
              d="M71 100C82 96 92 86 100 70V100Z"
              fill="var(--color-surface)"
            />
          </g>
        </svg>
      </div>
      {children}
    </section>
  );
}

/** White island for a form on the blue section. */
export function ShowroomPanel({ children }: { children: ReactNode }) {
  // The band's white secondary-button rule also reaches this panel, so the
  // default blue is restored here.
  return (
    <div className="tone-light rounded-2xl [&_.button-secondary]:border-[var(--color-brand)] [&_.button-secondary]:text-[var(--color-brand)]">
      {children}
    </div>
  );
}
