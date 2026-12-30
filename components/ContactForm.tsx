"use client";

import { FormEvent, useRef, useState } from "react";
import { whatsappHref } from "./contact-details";
import { WhatsAppIcon } from "./WhatsAppButton";

export default function ContactForm({
  mode = "contact",
  models = [],
}: {
  mode?: "contact" | "quote";
  models?: string[];
}) {
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState("");
  const [copying, setCopying] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  const subject =
    mode === "quote" ? "NWS seating enquiry" : "NWS workspace enquiry";
  const emailHref = `mailto:sales@nwsworkspace.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    // `required` accepts spaces, so blank answers are caught here.
    for (const name of ["name", "message"]) {
      const field = form.elements.namedItem(name) as HTMLInputElement;
      if (!field.value.trim()) {
        field.setCustomValidity("Please fill in this field.");
        field.reportValidity();
        return;
      }
    }
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const line = (label: string, text: string) =>
      text ? `${label}: ${text}` : "";
    const body = [
      "Hello NWS,",
      "",
      mode === "quote"
        ? "I’d like to discuss seating for my workspace."
        : "I have a workspace enquiry.",
      "",
      line("Name", value("name")),
      line("Email", value("email")),
      line("Phone", value("phone")),
      line("Company", value("company")),
      line("Models", models.join(", ")),
      line("Seating quantity", value("seats")),
      line("Timing", value("timeline")),
      "",
      "Details:",
      value("message"),
    ]
      .filter((text, index, all) => text !== "" || all[index - 1] !== "")
      .join("\n");
    const { submitter } = event.nativeEvent as SubmitEvent;
    const viaWhatsApp =
      submitter instanceof HTMLButtonElement && submitter.value === "whatsapp";
    if (viaWhatsApp) {
      window.open(whatsappHref(body), "_blank", "noopener,noreferrer");
    }
    // The review panel also opens after WhatsApp: a blocked or missing
    // WhatsApp cannot be detected, so the other ways to send stay in reach.
    setDraft(body);
    setFeedback(
      viaWhatsApp
        ? "WhatsApp should now be open with your enquiry. Press send there to reach us. If it didn’t open, use the options here."
        : "",
    );
    requestAnimationFrame(() => result.current?.focus());
  }

  async function copyDraft() {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(draft);
      setFeedback(
        "Enquiry copied. Paste it into an email to sales@nwsworkspace.com.",
      );
    } catch {
      setFeedback(
        "Copy isn’t available in this browser. Select and copy the enquiry text below.",
      );
    } finally {
      setCopying(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-9">
      <form
        onSubmit={prepare}
        className="space-y-6"
        onChange={(event) => {
          (event.target as unknown as HTMLInputElement).setCustomValidity("");
          if (draft) {
            setDraft("");
            setFeedback("");
          }
        }}
      >
        <div>
          <h2 className="text-2xl font-medium tracking-tight">
            {mode === "quote"
              ? "Tell us what you have in mind."
              : "What can we help with?"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
            Fill in the details and send them to our sales team on WhatsApp, or
            review the enquiry first and send it by email.
          </p>
          <p className="mt-3 text-xs text-[var(--color-text-muted)]">
            Fields marked * are required.
          </p>
        </div>
        {models.length > 0 && (
          <div className="rounded-lg border-l-[3px] border-[var(--color-brand)] bg-[var(--color-surface)] p-4">
            <p className="text-xs font-semibold">Your selected seating</p>
            <ul className="mt-2 space-y-1 text-sm">
              {models.map((model) => (
                <li key={model}>{model}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            {
              id: "name",
              label: "Your name",
              type: "text",
              required: true,
              autoComplete: "name",
            },
            {
              id: "email",
              label: "Email address",
              type: "email",
              required: true,
              autoComplete: "email",
            },
            {
              id: "phone",
              label: "Phone number",
              type: "tel",
              required: false,
              autoComplete: "tel",
            },
            {
              id: "company",
              label: "Company / organisation",
              type: "text",
              required: false,
              autoComplete: "organization",
            },
          ].map((field) => (
            <div key={field.id}>
              <label htmlFor={field.id} className="field-label">
                {field.label}
                {field.required ? " *" : ""}
              </label>
              <input
                id={field.id}
                name={field.id}
                type={field.type}
                autoComplete={field.autoComplete}
                required={field.required}
                maxLength={120}
                className="field"
              />
            </div>
          ))}
        </div>
        {mode === "quote" && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="seats" className="field-label">
                How many seats?
              </label>
              <select className="field" id="seats" name="seats" defaultValue="">
                <option value="">Choose a quantity</option>
                {[
                  "1 seat",
                  "2–10 seats",
                  "11–50 seats",
                  "51–100 seats",
                  "100+ seats",
                  "Still planning",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="timeline" className="field-label">
                When are you planning for?
              </label>
              <select
                className="field"
                id="timeline"
                name="timeline"
                defaultValue=""
              >
                <option value="">Choose a timeframe</option>
                {[
                  "As soon as possible",
                  "Within a month",
                  "1–3 months",
                  "Exploring options",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </div>
          </div>
        )}
        <div>
          <label htmlFor="message" className="field-label">
            {mode === "quote" ? "Tell us about your space" : "Your message"} *
          </label>
          <textarea
            className="field min-h-36 resize-y"
            id="message"
            name="message"
            rows={5}
            required
            maxLength={1500}
            placeholder="Your preferred models, workspace needs or questions…"
          />
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            Up to 1,500 characters. Avoid including sensitive information.
          </p>
        </div>
        <div className="grid gap-3">
          <button
            type="submit"
            value="whatsapp"
            className="button-primary w-full !gap-2.5"
          >
            <WhatsAppIcon /> Send on WhatsApp
          </button>
          <button type="submit" className="button-secondary w-full">
            Review your enquiry
          </button>
        </div>
        <p className="text-xs leading-6 text-[var(--color-text-muted)]">
          Your enquiry reaches us once you press send in WhatsApp or your email
          app.
        </p>
      </form>
      {draft && (
        <div
          ref={result}
          tabIndex={-1}
          data-reveal="slide"
          className="mt-8 border-t border-[var(--color-border)] pt-7"
        >
          <h3 className="text-xl font-medium">
            Your enquiry is ready to send.
          </h3>
          <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
            Send it on WhatsApp, or open the draft in your email app and send it
            to sales@nwsworkspace.com. You can also copy the text.
          </p>
          <div className="my-5 flex flex-wrap gap-3">
            <a
              className="button-primary !gap-2.5"
              href={whatsappHref(draft)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon /> Open in WhatsApp
            </a>
            <a className="button-secondary" href={emailHref}>
              Open email draft
            </a>
            <button
              type="button"
              onClick={copyDraft}
              disabled={copying}
              className="button-secondary"
            >
              {copying ? "Copying…" : "Copy enquiry"}
            </button>
          </div>
          <p role="status" aria-live="polite" className="mb-4 text-sm">
            {feedback}
          </p>
          <label htmlFor="enquiry-draft" className="field-label">
            Review or select your enquiry text
          </label>
          <textarea
            id="enquiry-draft"
            readOnly
            value={draft}
            rows={10}
            className="field text-sm leading-6"
          />
        </div>
      )}
    </div>
  );
}
