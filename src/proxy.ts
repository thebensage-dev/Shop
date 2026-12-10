import { NextResponse, type NextRequest } from "next/server";
import { checkoutDomain } from "@/lib/env";
import { contentSecurityPolicy } from "@/lib/security";

export function proxy(request: NextRequest) {
  // A fresh nonce per response. Next.js reads it from the request's policy and puts it on the
  // scripts it renders, so no inline script without it can run.
  const nonce = btoa(crypto.randomUUID());
  const policy = contentSecurityPolicy({
    dev: process.env.NODE_ENV !== "production",
    checkoutDomain: checkoutDomain(),
    nonce,
  });
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
