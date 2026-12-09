"use server";
// Hesap işlemleri: S-01 kayıt, S-02 giriş, S-04 çıkış, S-07 şifre sıfırlama (G2-05).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { nextPathFor } from "../session";
import { serverDb } from "../supabase/server";

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
  sent?: boolean;
  confirmEmail?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordProblem(p: string) {
  if (p.length < 8) return "Şifre en az 8 karakter olmalı.";
  if (!/\p{L}/u.test(p) || !/\d/.test(p)) return "Şifrede en az bir harf ve bir rakam olmalı.";
  return null;
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Yalnızca site içi, kullanıcının kendi alanındaki göreli adrese dönülür (açık yönlendirme yok) */
function safeNext(next: string | null, role: "aday" | "isveren") {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  const area = role === "aday" ? ["/aday", "/baslangic", "/plan"] : ["/isveren"];
  return area.some((a) => next === a || next.startsWith(`${a}/`) || next.startsWith(`${a}?`)) ? next : null;
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const role = form.get("role") === "isveren" ? "isveren" : "aday";
  const fullName = String(form.get("fullName") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { role, fullName, email };

  const fields: Record<string, string> = {};
  if (fullName.length < 2 || fullName.length > 80) fields.fullName = "Ad soyad 2–80 karakter olmalı.";
  if (!EMAIL.test(email)) fields.email = "Geçerli bir e-posta yaz.";
  const pw = passwordProblem(password);
  if (pw) fields.password = pw;
  if (Object.keys(fields).length) return { fields, values };

  const db = await serverDb();
  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: { data: { role, full_name: fullName }, emailRedirectTo: `${await origin()}/auth/callback` },
  });
  if (error) {
    if (error.code === "user_already_exists" || /already registered/i.test(error.message)) {
      return { error: "Bu e-postayla bir hesap var. Giriş yap.", values };
    }
    if (error.code === "weak_password") return { fields: { password: "Bu şifre çok zayıf; daha uzun ve tahmin edilmesi zor bir şifre seç." }, values };
    if (error.code === "over_email_send_rate_limit" || error.status === 429) return { error: "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.", values };
    console.error("[kayıt]", error);
    return { error: "Kayıt tamamlanamadı, tekrar dene.", values };
  }
  // E-posta doğrulaması açıksa ve e-posta zaten kayıtlıysa Supabase hata vermez, kimliksiz kullanıcı döner
  if (data.user && data.user.identities?.length === 0) return { error: "Bu e-postayla bir hesap var. Giriş yap.", values };
  if (!data.session) return { confirmEmail: email, values };
  redirect(role === "isveren" ? "/isveren/sirket" : "/baslangic");
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = form.get("next") ? String(form.get("next")) : null;
  const values = { email };
  if (!EMAIL.test(email) || !password) return { error: "E-posta veya şifre hatalı.", values };

  const db = await serverDb();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") return { error: "E-postanı doğrula. Gelen kutundaki bağlantıya tıkla.", confirmEmail: email, values };
    if (error.status === 429) return { error: "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.", values };
    return { error: "E-posta veya şifre hatalı.", values };
  }
  const { data: p } = await db.from("profiles").select("*").eq("id", data.user.id).single();
  if (!p) return { error: "Hesap bilgilerin bulunamadı. Tekrar dene.", values };
  const viewer = { id: p.id, role: p.role, fullName: p.full_name, email: p.email };
  redirect(safeNext(next, p.role) ?? (await nextPathFor(viewer)));
}

export async function resendConfirmation(email: string) {
  const db = await serverDb();
  await db.auth.resend({ type: "signup", email, options: { emailRedirectTo: `${await origin()}/auth/callback` } });
  return { sent: true };
}

export async function signOut() {
  const db = await serverDb();
  await db.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { fields: { email: "Geçerli bir e-posta yaz." }, values: { email } };
  const db = await serverDb();
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${await origin()}/auth/callback?next=/sifre-sifirla/yeni` });
  if (error && error.status === 429) return { error: "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.", values: { email } };
  if (error) console.error("[şifre sıfırlama]", error);
  // Hesap olsun olmasın aynı cevap (hesapların varlığı sızdırılmaz)
  return { sent: true, values: { email } };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const again = String(form.get("again") ?? "");
  const pw = passwordProblem(password);
  if (pw) return { fields: { password: pw } };
  if (password !== again) return { fields: { again: "İki şifre aynı değil." } };
  const db = await serverDb();
  const { data: u } = await db.auth.getUser();
  if (!u.user) return { error: "Bağlantının süresi dolmuş. Şifre sıfırlamayı yeniden başlat." };
  const { error } = await db.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { fields: { password: "Yeni şifre eskisiyle aynı olamaz." } };
    return { error: "Şifre değiştirilemedi, tekrar dene." };
  }
  const { data: p } = await db.from("profiles").select("*").eq("id", u.user.id).single();
  redirect(p ? await nextPathFor({ id: p.id, role: p.role, fullName: p.full_name, email: p.email }) : "/giris");
}
