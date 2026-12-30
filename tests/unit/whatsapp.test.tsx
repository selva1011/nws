import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { ContactMethodsView } from "@/app/contact/ContactMethods";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => route.pathname,
  useSearchParams: () => new URLSearchParams(),
}));

const SALES_CHAT = "https://wa.me/919566085040?text=";
const messageOf = (href: string) => decodeURIComponent(href.slice(SALES_CHAT.length));

afterEach(() => vi.restoreAllMocks());

describe("WhatsApp enquiries", () => {
  it("opens the sales chat with a greeting typed in", () => {
    render(<WhatsAppButton />);
    const link = screen.getByRole("link", { name: "Chat with us on WhatsApp" });
    const href = link.getAttribute("href")!;
    expect(href.startsWith(SALES_CHAT)).toBe(true);
    expect(messageOf(href)).toMatch(/^Hi Node Workspace Solutions/);
  });

  it("stays off the pages that have their own WhatsApp buttons", () => {
    route.pathname = "/contact";
    const { container } = render(<WhatsAppButton />);
    route.pathname = "/";
    expect(container).toBeEmptyDOMElement();
  });

  it("sends the completed form to the sales chat and keeps the other options", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const user = userEvent.setup();
    render(<ContactForm mode="quote" models={["OSLO MB (Medium Back)"]} />);
    await user.click(screen.getByRole("button", { name: "Send on WhatsApp" }));
    expect(open).not.toHaveBeenCalled(); // required fields are empty

    await user.type(screen.getByLabelText(/Your name/), "Test Visitor");
    await user.type(screen.getByLabelText(/Email address/), "visitor@example.test");
    await user.type(screen.getByLabelText(/Tell us about your space/), "Ten chairs & a sofa.");
    await user.click(screen.getByRole("button", { name: "Send on WhatsApp" }));

    expect(open).toHaveBeenCalledTimes(1);
    const href = String(open.mock.calls[0][0]);
    expect(href.startsWith(SALES_CHAT)).toBe(true);
    expect(messageOf(href)).toContain("Models: OSLO MB (Medium Back)");
    expect(messageOf(href)).toContain("Ten chairs & a sofa.");
    expect(screen.getByRole("status")).toHaveTextContent("Press send there");
    expect(screen.getByRole("link", { name: "Open in WhatsApp" })).toHaveAttribute("href", href);
    expect(screen.getByRole("link", { name: "Open email draft" })).toBeInTheDocument();
  });

  it("only reviews, without opening WhatsApp, from the review button", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.type(screen.getByLabelText(/Your name/), "Test Visitor");
    await user.type(screen.getByLabelText(/Email address/), "visitor@example.test");
    await user.type(screen.getByLabelText(/Your message/), "Hello");
    await user.click(screen.getByRole("button", { name: /Review your enquiry/ }));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByText("Your enquiry is ready to send.")).toBeInTheDocument();
  });
});

describe("Contact numbers", () => {
  it("offers WhatsApp and a call for the one contact, without a role", () => {
    render(<ContactMethodsView />);
    expect(screen.getByRole("link", { name: "WhatsApp Lokesh" }).getAttribute("href")).toContain("wa.me/919566085040");
    expect(screen.getByRole("link", { name: "Call Lokesh" })).toHaveAttribute("href", "tel:+919566085040");
    expect(screen.getAllByRole("link", { name: /^Call / })).toHaveLength(1);
    expect(screen.queryByText(/customer enquiries/i)).toBeNull();
  });

  it("lists one phone contact in the footer, without a role", () => {
    render(<Footer />);
    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.getByRole("link", { name: /Lokesh/ })).toHaveAttribute("href", "tel:+919566085040");
    expect(footer.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("tel:"))).toHaveLength(1);
    expect(footer.queryByText(/customer enquiries/i)).toBeNull();
  });
});
