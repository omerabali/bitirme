import "server-only";
// Oturumdaki kullanıcı ve yönlendirme kararları (S-02 sonraki adım tablosu; docs/02 bölüm 1.3).
// React cache: aynı istekte birden çok bileşen çağırsa da veritabanına bir kez gidilir.
import { redirect } from "next/navigation";
import { cache } from "react";
import { toCandidateProfile, toCompany, toUsage } from "./mappers";
import { serverDb } from "./supabase/server";
import type { CandidateProfile, Company, Role, UsageSummary, Viewer } from "./types";

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const db = await serverDb();
  const { data } = await db.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) return null;
  const { data: p } = await db.from("profiles").select("*").eq("id", uid).maybeSingle();
  if (!p) return null;
  return { id: p.id, role: p.role, fullName: p.full_name, email: p.email };
});

export async function requireViewer(role?: Role): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect("/giris");
  if (role && v.role !== role) redirect(v.role === "aday" ? "/aday" : "/isveren");
  return v;
}

export type CandidateState = { viewer: Viewer; profile: CandidateProfile; usage: UsageSummary | null };

export const getCandidateState = cache(async (): Promise<CandidateState> => {
  const viewer = await requireViewer("aday");
  const db = await serverDb();
  const [{ data: p }, { data: cp }, { data: usage }] = await Promise.all([
    db.from("profiles").select("*").eq("id", viewer.id).single(),
    db.from("candidate_profiles").select("*").eq("user_id", viewer.id).maybeSingle(),
    db.rpc("remaining_usage"),
  ]);
  return { viewer, profile: toCandidateProfile(p!, cp), usage: toUsage(usage) };
});

/** Aday paneli sayfaları: kısa sorular ve plan bitmeden panele girilmez */
export async function requireCandidateReady(): Promise<CandidateState> {
  const s = await getCandidateState();
  if (!s.profile.onboardingDone) redirect("/baslangic");
  if (!s.usage) redirect("/plan");
  return s;
}

export type EmployerState = { viewer: Viewer; company: Company | null };

export const getEmployerState = cache(async (): Promise<EmployerState> => {
  const viewer = await requireViewer("isveren");
  const db = await serverDb();
  const { data } = await db.from("companies").select("*").eq("owner_id", viewer.id).maybeSingle();
  return { viewer, company: data ? toCompany(data) : null };
});

/** İşveren paneli sayfaları: şirket profili olmadan ilerlenmez (I2-01) */
export async function requireCompany(): Promise<EmployerState & { company: Company }> {
  const s = await getEmployerState();
  if (!s.company) redirect("/isveren/sirket");
  return s as EmployerState & { company: Company };
}

/** Girişten sonra gidilecek yer: yarım kalan kullanıcı doğru adıma gider */
export async function nextPathFor(v: Viewer): Promise<string> {
  const db = await serverDb();
  if (v.role === "isveren") {
    const { data } = await db.from("companies").select("id").eq("owner_id", v.id).maybeSingle();
    return data ? "/isveren" : "/isveren/sirket";
  }
  const { data: cp } = await db.from("candidate_profiles").select("onboarding_done").eq("user_id", v.id).maybeSingle();
  if (!cp?.onboarding_done) return "/baslangic";
  const { data: period } = await db.from("usage_periods").select("id").eq("owner_id", v.id).limit(1);
  return period?.length ? "/aday" : "/plan";
}
