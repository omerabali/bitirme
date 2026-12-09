// Giriş ve rol yönlendirmesi (G2-03). Asıl yetki RLS'te; bu katman kullanıcıyı doğru sayfaya götürür.
import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "./lib/supabase/proxy";

const CANDIDATE = ["/aday", "/baslangic", "/plan"];
const EMPLOYER = ["/isveren"];
const AUTH_PAGES = ["/giris", "/kayit"];

const under = (path: string, roots: string[]) => roots.some((r) => path === r || path.startsWith(`${r}/`));

export async function proxy(request: NextRequest) {
  const { response, userId, role } = await refreshSession(request);
  const path = request.nextUrl.pathname;
  const go = (to: string) => {
    const url = request.nextUrl.clone();
    url.pathname = to;
    url.search = "";
    const res = NextResponse.redirect(url);
    // Tazelenen oturum çerezlerini yönlendirmeye de taşı
    for (const c of response().cookies.getAll()) res.cookies.set(c);
    return res;
  };

  if (!userId && (under(path, CANDIDATE) || under(path, EMPLOYER))) {
    const url = request.nextUrl.clone();
    url.pathname = "/giris";
    url.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (userId && role === "isveren" && under(path, CANDIDATE)) return go("/isveren");
  if (userId && role === "aday" && under(path, EMPLOYER)) return go("/aday");
  if (userId && under(path, AUTH_PAGES)) return go(role === "isveren" ? "/isveren" : "/aday");
  return response();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
