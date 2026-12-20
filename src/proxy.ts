import { NextResponse, type NextRequest } from "next/server";

import { lastPlaceIn, placeCookie } from "@/infra/session";
import { placeRoute } from "@/routes";

export function proxy(request: NextRequest): NextResponse {
  const query = request.nextUrl.searchParams;
  const last = query.has("system") || query.has("place") ? null : lastPlaceIn(request.cookies);
  if (last) return NextResponse.redirect(new URL(placeRoute(last.system, last.place), request.url));
  const response = NextResponse.next();
  const cookie = placeCookie(query.get("system"), query.get("place"));
  if (cookie) response.cookies.set(cookie);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/system",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
