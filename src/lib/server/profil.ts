"use server";
// Profil ve plan: S-03 kısa sorular, S-05 plan seçimi, ad düzenleme (G2-06, A2-08).
import { revalidatePath } from "next/cache";
import { fail, fromDbError, ok, type Result } from "../errors";
import { getViewer } from "../session";
import { serverDb } from "../supabase/server";
import type { Goal, PlanId, SearchStatus, WorkType } from "../types";

const STATUSES: SearchStatus[] = ["aktif", "bakiniyor", "henuz-degil"];
const TYPES: WorkType[] = ["staj", "tam-zamanli", "yari-zamanli"];
const GOALS: Goal[] = ["ilan-bulmak", "cv-guclendirmek", "basvuru-duzeni", "mulakat-hazirlik"];

export type OnboardingInput = {
  searchStatus: SearchStatus;
  targetRole: string;
  city: string;
  workTypes: WorkType[];
  remoteOk: boolean;
  goals: Goal[];
};

export async function saveOnboarding(input: OnboardingInput): Promise<Result> {
  const v = await getViewer();
  if (!v) return fail("Oturumun sona erdi. Tekrar giriş yap.");
  if (v.role !== "aday") return fail("Bu işlem için yetkin yok.");
  const role = input.targetRole?.trim() ?? "";
  const city = input.city?.trim() ?? "";
  const types = [...new Set(input.workTypes)].filter((t) => TYPES.includes(t));
  const goals = [...new Set(input.goals)].filter((g) => GOALS.includes(g));
  if (!STATUSES.includes(input.searchStatus) || role.length < 2 || role.length > 80 || city.length < 2 || city.length > 60 || !types.length || !goals.length) {
    return fail("Cevaplardan biri eksik. Geri dönüp kontrol et.");
  }
  const db = await serverDb();
  const { error, count } = await db
    .from("candidate_profiles")
    .update({ search_status: input.searchStatus, target_role: role, city, work_types: types, remote_ok: !!input.remoteOk, goals, onboarding_done: true }, { count: "exact" })
    .eq("user_id", v.id);
  if (error) return fromDbError(error);
  if (!count) return fail("Cevapların kaydedilemedi, tekrar dene.");
  revalidatePath("/aday", "layout");
  return ok(null);
}

export async function choosePlan(plan: PlanId): Promise<Result> {
  if (plan !== "ucretsiz" && plan !== "pro") return fail("Plan seçilemedi, tekrar dene.");
  const db = await serverDb();
  const { error } = await db.rpc("choose_plan", { p_plan: plan });
  if (error) return fromDbError(error);
  revalidatePath("/aday", "layout");
  revalidatePath("/plan");
  return ok(null);
}

export async function updateFullName(name: string): Promise<Result<string>> {
  const v = await getViewer();
  if (!v) return fail("Oturumun sona erdi. Tekrar giriş yap.");
  const full = name.trim().replace(/\s+/g, " ");
  if (full.length < 2 || full.length > 80) return fail("Ad soyad 2–80 karakter olmalı.", { fields: { fullName: "Ad soyad 2–80 karakter olmalı." } });
  const db = await serverDb();
  const { error } = await db.from("profiles").update({ full_name: full }).eq("id", v.id);
  if (error) return fromDbError(error);
  revalidatePath("/", "layout");
  return ok(full);
}
