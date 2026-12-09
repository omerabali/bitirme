import "server-only";
// SAHİBİ: Kişi 3 (Murat) · İşveren okuma işlemleri (S-34, S-42). RLS yalnızca kendi şirketinin ilanlarını ve
// o ilanlara gelen başvuruları döndürür; başvuruda yalnızca gönderilen CV sürümü görünür.
import { APPLICATION_SELECT, JOB_SELECT, toApplication, toJob } from "@/lib/mappers";
import type { Db } from "@/lib/supabase/server";
import type { Application, Job } from "@/lib/types";

export type EmployerJob = Job & { applicationCount: number; newCount: number };

export async function myJobs(db: Db, companyId: string): Promise<EmployerJob[]> {
  const [jobs, apps] = await Promise.all([
    db.from("jobs").select(JOB_SELECT).eq("company_id", companyId).order("updated_at", { ascending: false }),
    db.from("applications").select("job_id, stage"),
  ]);
  if (jobs.error) throw jobs.error;
  const rows = apps.data ?? [];
  return (jobs.data ?? []).map((r) => ({
    ...toJob(r),
    applicationCount: rows.filter((a) => a.job_id === r.id && a.stage !== "geri-cekildi").length,
    newCount: rows.filter((a) => a.job_id === r.id && a.stage === "yeni").length,
  }));
}

export async function myJob(db: Db, id: string): Promise<EmployerJob | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("jobs").select(JOB_SELECT).eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: apps } = await db.from("applications").select("stage").eq("job_id", id);
  return { ...toJob(data), applicationCount: (apps ?? []).filter((a) => a.stage !== "geri-cekildi").length, newCount: (apps ?? []).filter((a) => a.stage === "yeni").length };
}

/** Başvurular, en yeni önce. Aday adı ve gönderilen sürüm içeriğiyle. */
export async function applications(db: Db, jobId?: string): Promise<Application[]> {
  let q = db.from("applications").select(APPLICATION_SELECT).order("created_at", { ascending: false });
  if (jobId) q = q.eq("job_id", jobId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map(toApplication);
}

export async function applicationWithNote(db: Db, id: string): Promise<{ app: Application; note: string } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [{ data }, { data: note }] = await Promise.all([
    db.from("applications").select(APPLICATION_SELECT).eq("id", id).maybeSingle(),
    db.from("application_notes").select("note").eq("application_id", id).maybeSingle(),
  ]);
  return data ? { app: toApplication(data), note: note?.note ?? "" } : null;
}

export async function newApplicationCount(db: Db): Promise<number> {
  const { count } = await db.from("applications").select("id", { count: "exact", head: true }).eq("stage", "yeni");
  return count ?? 0;
}
