import { NextRequest, NextResponse } from "next/server";
import { siteUrl } from "@/lib/site-url";

export function middleware(request: NextRequest) {
  // Старый сайт на Vercel: все ссылки ведут на основной домен.
  // Цель фиксированная: NEXT_PUBLIC_SITE_URL на Vercel может указывать
  // на сам vercel.app — тогда получилась бы петля редиректов.
  const host = request.headers.get("host") ?? "";
  if (host.endsWith(".vercel.app")) {
    const target = siteUrl().endsWith(".vercel.app")
      ? "https://negalingerie.ru"
      : siteUrl();

    return NextResponse.redirect(
      `${target}${request.nextUrl.pathname}${request.nextUrl.search}`,
      308,
    );
  }

  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
