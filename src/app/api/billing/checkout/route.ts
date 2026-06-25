import { type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const url = new URL("/api/stripe/create-checkout-session", request.url);
  return fetch(url, { method: "POST", headers: request.headers });
}
