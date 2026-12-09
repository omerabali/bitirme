import "server-only";
// SAHİBİ: Kişi 2 (Kerem) · Aday paneli okuma işlemleri (S-19, S-28, S-14, S-13, S-41).
// Hepsi oturumdaki adayın yetkisiyle çalışır; RLS başka adayın satırını zaten döndürmez.
import {
  JOB_SELECT, TRACKING_SELECT, toCvData, toCvFile, toCvRecord, toJob, toMatchRun, toTracking, toVersionSummary,
} from "@/lib/mappers";
import { filterJobs } from "@/lib/match";
import type { Db } from "@/lib/supabase/server";
import type { CvData, CvFile, CvRecord, CvVersionSummary, Job, MatchPreferences, MatchRun, TrackingRecord } from "@/lib/types";

/** Yayındaki platform ilanları, en yeni önce */
export async function publishedJobs(db: Db): Promise<Job[]> {
  const { data, error } = await db
    .from("jobs")
    .select(JOB_SELECT)
    .eq("status", "yayinda")
    .neq("source_type", "dis-manuel")
    .order("first_published_at", { ascending: false, nullsFirst: false })
    .limit(500);
  if (error) throw error;
  return (data ?? []).map(toJob);
}

/** Kimlikleri verilen ilanlar (kapanmış ama takipte olanlar dahil; RLS süzer) */
export async function jobsByIds(db: Db, ids: string[]): Promise<Job[]> {
  if (!ids.length) return [];
  const { data, error } = await db.from("jobs").select(JOB_SELECT).in("id", ids);
  if (error) throw error;
  return (data ?? []).map(toJob);
}

export async function jobById(db: Db, id: string): Promise<Job | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("jobs").select(JOB_SELECT).eq("id", id).neq("status", "taslak").maybeSingle();
  return data ? toJob(data) : null;
}

export async function trackingList(db: Db): Promise<TrackingRecord[]> {
  const { data, error } = await db.from("tracking").select(TRACKING_SELECT).order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toTracking);
}

export async function lastMatch(db: Db): Promise<MatchRun | null> {
  const { data } = await db.from("match_runs").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data ? toMatchRun(data) : null;
}

export type MainCv = { record: CvRecord; latest: CvData } | null;

export async function mainCv(db: Db): Promise<MainCv> {
  const { data: cv } = await db.from("cvs").select("*").eq("is_main", true).maybeSingle();
  if (!cv || cv.latest_version < 1) return null;
  const { data: v } = await db.from("cv_versions").select("*").eq("cv_id", cv.id).eq("version_no", cv.latest_version).single();
  return v ? { record: toCvRecord(cv), latest: toCvData(v) } : null;
}

export type CvOverview = { cvs: CvRecord[]; versions: CvVersionSummary[]; files: CvFile[] };

/** CV Stüdyosu: bütün CV'ler (ana + ilana özel), sürüm listesi ve yüklenen dosyalar */
export async function cvOverview(db: Db): Promise<CvOverview> {
  const [cvs, versions, files] = await Promise.all([
    db.from("cvs").select("*").order("is_main", { ascending: false }).order("updated_at", { ascending: false }),
    db.from("cv_versions").select("id, cv_id, version_no, label, reason, created_at").order("version_no", { ascending: false }),
    db.from("cv_files").select("*").order("created_at", { ascending: false }),
  ]);
  if (cvs.error) throw cvs.error;
  return {
    cvs: (cvs.data ?? []).map(toCvRecord),
    versions: (versions.data ?? []).map(toVersionSummary),
    files: (files.data ?? []).map(toCvFile),
  };
}

export async function versionById(db: Db, id: string): Promise<CvData | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("cv_versions").select("*").eq("id", id).maybeSingle();
  return data ? toCvData(data) : null;
}

/** Bir CV'nin son sürümü */
export async function latestOf(db: Db, cvId: string): Promise<CvData | null> {
  const { data } = await db.from("cv_versions").select("*").eq("cv_id", cvId).order("version_no", { ascending: false }).limit(1).maybeSingle();
  return data ? toCvData(data) : null;
}

/** S-32b · Son eşleştirmeden sonra yayımlanan ve tercihlere uyan ilan sayısı (hak harcamaz) */
export function newJobsSince(jobs: Job[], prefs: MatchPreferences, run: MatchRun | null): number {
  if (!run) return 0;
  const seen = new Set(run.results.map((r) => r.jobId));
  return filterJobs(jobs, prefs).filter((j) => !seen.has(j.id) && (j.publishedAt ?? j.createdAt) > run.ranAt).length;
}

/** Sonuç hangi tercih ve CV sürümüyle üretildiyse onunla karşılaştırılır; biri değiştiyse "güncel değil" */
export function isStale(run: MatchRun | null, prefs: MatchPreferences, latestVersionId?: string): boolean {
  if (!run) return false;
  const p = run.preferences;
  const samePrefs =
    p?.targetRole === prefs.targetRole && p?.city === prefs.city && p?.remoteOk === prefs.remoteOk &&
    [...(p?.workTypes ?? [])].sort().join() === [...prefs.workTypes].sort().join();
  return !samePrefs || (run.cvVersionId ?? undefined) !== latestVersionId;
}

export type ActivityItem = { id: string; date: string; title: string; description: string; href?: string };

/** S-41 · Son etkinlikler: adayın kendi kayıtlarından, en yeni 10 olay */
export async function recentActivity(db: Db): Promise<ActivityItem[]> {
  const [versions, tracking, runs] = await Promise.all([
    db.from("cv_versions").select("id, label, version_no, reason, created_at").order("created_at", { ascending: false }).limit(10),
    db.from("tracking").select("id, status, created_at, updated_at, job_id, jobs(title)").order("updated_at", { ascending: false }).limit(10),
    db.from("match_runs").select("id, created_at, results").order("created_at", { ascending: false }).limit(5),
  ]);
  const items: ActivityItem[] = [];
  for (const v of versions.data ?? []) {
    items.push({
      id: "v" + v.id,
      date: v.created_at,
      title: v.version_no === 1 ? `${v.label} oluşturuldu` : `${v.label} sürüm ${v.version_no} kaydedildi`,
      description: v.reason === "geri-donus" ? "Eski bir sürüme dönüldü." : v.reason === "oneri" ? "Kabul ettiğin öneriyle yeni sürüm." : "Form ile kaydedildi.",
      href: "/aday/cv",
    });
  }
  const statusText: Record<string, string> = {
    kaydedildi: "İlan kaydedildi",
    hazirlaniyor: "Başvuru hazırlanıyor",
    basvuruldu: "Başvuru gönderildi",
    mulakat: "Mülakat aşamasına geçildi",
    sonuclandi: "Başvuru sonuçlandı",
  };
  for (const t of tracking.data ?? []) {
    const job = (t.jobs as { title: string } | null)?.title ?? "İlan";
    items.push({ id: "t" + t.id, date: t.updated_at, title: statusText[t.status] ?? "Takip güncellendi", description: job, href: "/aday/basvurular" });
  }
  for (const r of runs.data ?? []) {
    const n = Array.isArray(r.results) ? r.results.length : 0;
    items.push({ id: "m" + r.id, date: r.created_at, title: "Eşleştirme çalıştırıldı", description: `${n} ilan tercihlerine göre sıralandı.`, href: "/aday" });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
}
