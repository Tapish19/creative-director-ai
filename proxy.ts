import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/demo" || request.nextUrl.pathname === "/portfolio-sample.mp4")
    return NextResponse.next();
  let response = NextResponse.next({ request });
  const config = getSupabaseConfig();
  if (!config) return response;

  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Each workspace uses its own session for row-level access control.
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const studioPage = path === "/" || path === "/settings" || path === "/campaigns" || path.startsWith("/campaigns/");
  if (!user && studioPage && request.method === "GET") {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) return new NextResponse("Your workspace could not be opened. Please try again shortly.", {
      status: error.status === 429 ? 429 : 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"] };
