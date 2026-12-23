import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { DEV_ROLE_COOKIE } from "./lib/dev-cookies";

// Next.js 16 "proxy" (formerly middleware): locale negotiation and prefixing.
// In sample-data mode, visitors without a sample role go to the development sign-in.
// Phase 1A replaces that with the BFF session check against our IAM.
const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_API_MODE === "mock") {
    const { pathname } = request.nextUrl;
    const locale = routing.locales.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
    const signInPath = `/${locale}/dev/sign-in`;
    if (locale && pathname !== signInPath && !request.cookies.has(DEV_ROLE_COOKIE))
      return NextResponse.redirect(new URL(signInPath, request.url));
  }
  return intl(request);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
