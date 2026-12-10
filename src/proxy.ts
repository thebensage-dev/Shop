import { NextResponse } from "next/server";
import { checkoutDomain } from "@/lib/env";
import { contentSecurityPolicy } from "@/lib/security";

export function proxy() {
  const response = NextResponse.next();
  response.headers.set(
    "Content-Security-Policy",
    contentSecurityPolicy({
      dev: process.env.NODE_ENV !== "production",
      checkoutDomain: checkoutDomain(),
    }),
  );
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
