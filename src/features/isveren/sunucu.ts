"use server";
// SAHİBİ: Kişi 3 (Murat) · İşveren yazma işlemleri: şirket (S-15), ilan (S-16, S-17, S-18), başvuru (S-33).
// Kullanıcı kimliği oturumdan okunur; şirket ve ilan sahipliğini RLS ayrıca denetler.
import { revalidatePath } from "next/cache";
import { fail, fromDbError, MESSAGES, ok, type Result } from "@/lib/errors";
import { getViewer } from "@/lib/session";
import { serverDb, type Db } from "@/lib/supabase/server";
import type { ApplicationResult, ApplicationStage, Company, JobDraft, JobStatus, Viewer } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TYPES = ["staj", "tam-zamanli", "yari-zamanli"];
const MODES = ["yerinde", "hibrit", "uzaktan"];
const refresh = () => revalidatePath("/isveren", "layout");
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });

async function employer(): Promise<{ v: Viewer; db: Db } | Result<never>> {
  const v = await getViewer();
  if (!v) return fail(MESSAGES.GIRIS_GEREKLI);
  if (v.role !== "isveren") return fail(MESSAGES.YETKI_YOK);
  return { v, db: await serverDb() };
}

export type CompanyInput = Pick<Company, "name" | "sector" | "city"> & { about?: string; website?: string };

/** S-15 · Şirketi kaydet: yoksa açılır, varsa güncellenir (bir işveren = bir şirket) */
export async function saveCompany(input: CompanyInput): Promise<Result<{ id: string; created: boolean }>> {
  const c = await employer();
  if ("ok" in c) return c;
  const name = input.name.trim().replace(/\s+/g, " ");
  const sector = input.sector.trim();
  const city = input.city.trim();
  const about = input.about?.trim() || null;
  const website = input.website?.trim() || null;
  const fields: Record<string, string> = {};
  if (name.length < 2 || name.length > 100) fields.name = "Kurum adı 2–100 karakter olmalı.";
  if (sector.length < 2 || sector.length > 60) fields.sector = "Sektör yaz.";
  if (city.length < 2 || city.length > 60) fields.city = "Şehir yaz.";
  if (about && about.length > 300) fields.about = "Tanıtım en fazla 300 karakter olabilir.";
  if (website && !/^https:\/\/[^\s]+\.[^\s]+$/.test(website)) fields.website = "Web adresi https:// ile başlamalı.";
  if (Object.keys(fields).length) return fail("Bazı alanlar eksik veya hatalı.", { fields });

  const { data: existing } = await c.db.from("companies").select("id").eq("owner_id", c.v.id).maybeSingle();
  if (existing) {
    const { error } = await c.db.from("companies").update({ name, sector, city, about, website }).eq("id", existing.id);
    if (error) return fromDbError(error);
    refresh();
    revalidatePath("/aday", "layout");
    return ok({ id: existing.id, created: false });
  }
  const { data, error } = await c.db.from("companies").insert({ owner_id: c.v.id, name, sector, city, about, website }).select("id").single();
  if (error) return fromDbError(error, { duplicate: "Bu hesaba bağlı bir şirket zaten var." });
  refresh();
  return ok({ id: data.id, created: true });
}

function cleanJob(d: JobDraft) {
  const list = (a: string[]) => a.map((x) => x.trim()).filter(Boolean).slice(0, 15).map((x) => x.slice(0, 300));
  const job = {
    title: d.title.trim(),
    sector: d.sector.trim(),
    city: d.city.trim(),
    work_type: d.workType,
    work_mode: d.workMode,
    tasks: list(d.tasks),
    requirements: list(d.requirements),
    preferred: list(d.preferred),
    deadline: d.deadline || null,
  };
  const fields: Record<string, string> = {};
  if (job.title.length < 2 || job.title.length > 120) fields.title = "Pozisyon adı 2–120 karakter olmalı.";
  if (job.sector.length < 2) fields.sector = "Sektör yaz.";
  if (job.city.length < 2) fields.city = "Şehir yaz.";
  if (!TYPES.includes(job.work_type) || !MODES.includes(job.work_mode)) fields.workType = "Çalışma türü ve biçimi seç.";
  if (job.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(job.deadline)) fields.deadline = "Geçerli bir tarih seç.";
  return { job, fields };
}

function publishProblem(job: ReturnType<typeof cleanJob>["job"]) {
  if (!job.tasks.length || !job.requirements.length) return "Yayımlamak için en az bir görev ve bir zorunlu şart ekle.";
  if (job.deadline && job.deadline < today()) return MESSAGES.SON_TARIH_GECMIS;
  return null;
}

/** S-16 · İlan oluştur. Aynı istek kimliği tek ilan üretir (çift tık). */
export async function createJob(draft: JobDraft, status: "taslak" | "yayinda", requestId: string): Promise<Result<{ id: string }>> {
  if (!UUID.test(requestId)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await employer();
  if ("ok" in c) return c;
  const { data: company } = await c.db.from("companies").select("id").eq("owner_id", c.v.id).maybeSingle();
  if (!company) return fail("Önce şirket profilini doldur.");
  const { job, fields } = cleanJob(draft);
  if (Object.keys(fields).length) return fail("Bazı alanlar eksik veya hatalı.", { fields });
  if (status === "yayinda") {
    const p = publishProblem(job);
    if (p) return fail(p);
  }
  const { data, error } = await c.db
    .from("jobs")
    .insert({ ...job, company_id: company.id, status, request_id: requestId })
    .select("id")
    .single();
  if (error?.code === "23505") {
    const { data: prev } = await c.db.from("jobs").select("id").eq("company_id", company.id).eq("request_id", requestId).single();
    if (prev) return ok({ id: prev.id });
  }
  if (error) return fromDbError(error);
  refresh();
  revalidatePath("/aday", "layout");
  return ok({ id: data.id });
}

/** S-17 · İlanı güncelle (+ isteğe bağlı yayımla). Başvurular başvuru anındaki kopyayı korur. */
export async function updateJob(id: string, draft: JobDraft, publish?: "yayinda"): Promise<Result> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await employer();
  if ("ok" in c) return c;
  const { job, fields } = cleanJob(draft);
  if (Object.keys(fields).length) return fail("Bazı alanlar eksik veya hatalı.", { fields });
  const { data: current } = await c.db.from("jobs").select("status").eq("id", id).maybeSingle();
  if (!current) return fail("İlan bulunamadı.");
  if (publish || current.status === "yayinda") {
    const p = publishProblem(job);
    if (p) return fail(p);
  }
  const { data, error } = await c.db
    .from("jobs")
    .update({ ...job, ...(publish ? { status: "yayinda" as const } : {}) })
    .eq("id", id)
    .select("id");
  if (error) return fromDbError(error);
  if (!data?.length) return fail(MESSAGES.YETKI_YOK);
  refresh();
  revalidatePath("/aday", "layout");
  return ok(null);
}

/**
 * S-18 · Durum geçişleri (docs/02 bölüm 5.3): Taslak→Yayında (kurallar), Yayında→Taslak (başvuru yoksa),
 * Yayında→Kapalı, Kapalı→Yayında (son tarih geçmişse yeni tarih zorunlu). Silme yok.
 */
export async function setJobStatus(id: string, status: Exclude<JobStatus, "incelemede">, newDeadline?: string): Promise<Result> {
  if (!UUID.test(id) || !["taslak", "yayinda", "kapali"].includes(status)) return fail(MESSAGES.GECERSIZ_DURUM);
  const c = await employer();
  if ("ok" in c) return c;
  const { data: job } = await c.db.from("jobs").select("*").eq("id", id).maybeSingle();
  if (!job) return fail("İlan bulunamadı.");
  if (job.status === status) return ok(null);
  const patch: { status: typeof status; deadline?: string } = { status };
  if (status === "yayinda") {
    const deadline = newDeadline || job.deadline;
    if (deadline && deadline < today()) return fail("Son başvuru tarihi geçmiş. Yeniden yayımlamak için yeni bir tarih seç.", { code: "YENI_TARIH" });
    if (newDeadline) patch.deadline = newDeadline;
    if (!job.tasks.length || !job.requirements.length) return fail("Yayımlamak için en az bir görev ve bir zorunlu şart ekle.");
  }
  const { error } = await c.db.from("jobs").update(patch).eq("id", id);
  if (error) return fromDbError(error);
  refresh();
  revalidatePath("/aday", "layout");
  return ok(null);
}

/** S-33 · Aşama, sonuç ve mülakat zamanı. Mülakat/Sonuçlandı adayın takibine tetikleyiciyle yansır. */
export async function updateApplication(
  id: string,
  patch: { stage?: Exclude<ApplicationStage, "geri-cekildi">; result?: ApplicationResult | null; interviewAt?: string | null },
): Promise<Result> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await employer();
  if ("ok" in c) return c;
  const row: { stage?: typeof patch.stage; result?: ApplicationResult | null; interview_at?: string | null } = {};
  if (patch.stage) {
    if (!["yeni", "incelemede", "mulakat", "sonuclandi"].includes(patch.stage)) return fail(MESSAGES.GECERSIZ_DURUM);
    row.stage = patch.stage;
  }
  if (patch.result !== undefined) {
    if (patch.result && !["olumlu", "olumsuz"].includes(patch.result)) return fail(MESSAGES.GECERSIZ_GIRDI);
    row.result = patch.result;
  }
  if (patch.interviewAt !== undefined) {
    if (patch.interviewAt && Number.isNaN(Date.parse(patch.interviewAt))) return fail("Geçerli bir tarih ve saat seç.");
    row.interview_at = patch.interviewAt ? new Date(patch.interviewAt).toISOString() : null;
  }
  const { data, error } = await c.db.from("applications").update(row).eq("id", id).select("id");
  if (error) return fromDbError(error);
  if (!data?.length) return fail("Başvuru bulunamadı.");
  refresh();
  return ok(null);
}

/** İşveren notu: yalnızca işveren görür (ayrı tablo; adaya hiçbir yoldan dönmez) */
export async function saveNote(applicationId: string, note: string): Promise<Result> {
  if (!UUID.test(applicationId)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const text = note.trim();
  if (text.length > 2000) return fail("Not en fazla 2000 karakter olabilir.");
  const c = await employer();
  if ("ok" in c) return c;
  // Önce güncelle; not yoksa ekle (birincil anahtar güncellenmez)
  const { data: updated, error: ue } = await c.db.from("application_notes").update({ note: text }).eq("application_id", applicationId).select("application_id");
  if (ue) return fromDbError(ue);
  if (!updated?.length) {
    const { error } = await c.db.from("application_notes").insert({ application_id: applicationId, note: text });
    if (error) return fromDbError(error);
  }
  revalidatePath(`/isveren/basvurular/${applicationId}`);
  return ok(null);
}
