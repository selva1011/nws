import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MotionProvider from "@/components/MotionProvider";
import AppLoader from "@/components/AppLoader";
import WhatsAppButton from "@/components/WhatsAppButton";

export const metadata: Metadata = {
  metadataBase: new URL("https://nwsworkspace.com"),
  title: "Node Workspace Solutions | Ergonomic Office Furniture Chennai",
  description: "Explore office chairs, executive seating and workspace solutions from Node Workspace Solutions in Chennai.",
  openGraph: { title: "Node Workspace Solutions", description: "Office seating and workspace solutions in Chennai.", siteName: "NWS", type: "website", locale: "en_IN", images: ["/images/showroom-hero.png"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const organization = { "@context": "https://schema.org", "@type": "Organization", "@id": "https://nwsworkspace.com/#organization", name: "Node Workspace Solutions", alternateName: "NWS", url: "https://nwsworkspace.com" };
  // Browser extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body> before hydration.
  // The suppression covers <body>'s own attributes only; mismatches in its descendants are still reported.
  // Marks repeat loads in the same browser session so the launch loader and
  // the delayed first-paint entrances are skipped (see docs/ai-development/motion.md).
  const introScript = 'try{var k="nws:intro";if(sessionStorage.getItem(k)){document.documentElement.dataset.intro="skip"}else{sessionStorage.setItem(k,"1")}}catch(e){}';
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><body suppressHydrationWarning><script dangerouslySetInnerHTML={{ __html: introScript }} /><AppLoader /><MotionProvider><a href="#main-content" className="skip-link">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} /><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /><WhatsAppButton /></MotionProvider></body></html>;
}
