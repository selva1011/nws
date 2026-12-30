// The one place for the phone numbers and WhatsApp links used on the site.
export const SALES_CONTACT = {
  name: "Lokesh",
  phone: "+91 95660 85040",
  tel: "tel:+919566085040",
};

const GREETING =
  "Hi Node Workspace Solutions, I found you through your website and would like to know more about your office seating.";

// Opens a chat with the number above, with the message already typed. The
// visitor still presses send in WhatsApp.
export function whatsappHref(message = GREETING) {
  return `https://wa.me/919566085040?text=${encodeURIComponent(message)}`;
}
