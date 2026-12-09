// E-posta doğrulama ve şifre sıfırlama bağlantılarının dönüş adresi: kodu oturuma çevirir.
import { NextResponse, type NextRequest } from "next/server";
import { serverDb } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/giris";
  if (code) {
    const db = await serverDb();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(target === "/giris" ? "/giris?dogrulandi=1" : target, url.origin));
  }
  return NextResponse.redirect(new URL("/giris?baglanti=gecersiz", url.origin));
}
