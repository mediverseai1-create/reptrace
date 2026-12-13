import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { configured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const toLogin = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(url);
  };
  const isApp = path === "/app" || path.startsWith("/app/");
  if (!configured) return isApp ? toLogin() : NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user && isApp) return toLogin();
  return response;
}

export const config = { matcher: ["/app/:path*", "/login", "/signup", "/reset-password"] };
