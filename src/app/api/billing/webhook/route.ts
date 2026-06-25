import { type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const url = new URL("/api/stripe/webhook", request.url);
  return fetch(url, {
    method: "POST",
    headers: request.headers,
    body: await request.text()
  });
}
