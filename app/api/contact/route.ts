import { NextResponse } from "next/server";

// Nothing on the site calls this endpoint: enquiries go through WhatsApp or
// email. It checks the request and then says plainly that it cannot deliver.
// It never logs what was sent, because that is personal data.
const LIMITS = { name: 120, email: 120, phone: 120, message: 1500 };
const MAX_BODY = 20_000;

const reject = (message: string, status: number) =>
  NextResponse.json({ message }, { status });

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return reject("Request is too large", 400);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reject("Request is not valid JSON", 400);
  }
  if (typeof body !== "object" || body === null) {
    return reject("Missing required fields", 400);
  }

  const values = body as Record<string, unknown>;
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = values[field] ?? "";
    if (typeof value !== "string" || value.length > limit) {
      return reject(`Invalid ${field}`, 400);
    }
    if (!value.trim() && field !== "phone") {
      return reject("Missing required fields", 400);
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((values.email as string).trim())) {
    return reject("Invalid email", 400);
  }

  return reject(
    "Online delivery is not available. Please contact us on WhatsApp or by email.",
    501,
  );
}
