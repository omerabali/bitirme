"use server";
// S-31 · Eşleştirme sunucuda (G2-07). Önce hesaplanır, sonra tek işlemde kaydedilip 1 hak düşülür.
// Aynı istek kimliği ikinci kez gelirse önceki sonuç döner ve hak düşmez (çift tık, yeniden deneme).
import { revalidatePath } from "next/cache";
import { fail, fromDbError, MESSAGES, ok, type Result } from "../errors";
import { fmtDate } from "../labels";
import { JOB_SELECT, toCvContent, toJob, toMatchRun } from "../mappers";
import { runMatch } from "../match";
import { emptyCv } from "../cv";
import { getViewer } from "../session";
import { serverDb } from "../supabase/server";
import type { Json } from "../database.types";
import type { MatchPreferences, MatchRun } from "../types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function runMatching(requestId: string): Promise<Result<MatchRun>> {
  if (!UUID.test(requestId)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const v = await getViewer();
  if (!v) return fail(MESSAGES.GIRIS_GEREKLI);
  if (v.role !== "aday") return fail(MESSAGES.YETKI_YOK);
  const db = await serverDb();

  // Aynı istek daha önce işlendiyse hesaplamaya gerek yok
  const { data: prev } = await db.from("match_runs").select("*").eq("request_id", requestId).maybeSingle();
  if (prev) return ok(toMatchRun(prev));

  const [{ data: cp }, { data: cv }, { data: jobs, error: jobsError }] = await Promise.all([
    db.from("candidate_profiles").select("*").eq("user_id", v.id).single(),
    db.from("cvs").select("id, latest_version").eq("is_main", true).maybeSingle(),
    db.from("jobs").select(JOB_SELECT).eq("status", "yayinda").neq("source_type", "dis-manuel").limit(500),
  ]);
  if (jobsError) return fromDbError(jobsError);
  if (!cp?.onboarding_done) return fail("Önce kısa soruları tamamla.");

  let content = emptyCv({ fullName: v.fullName, email: v.email });
  let versionId: string | null = null;
  if (cv && cv.latest_version > 0) {
    const { data: ver } = await db.from("cv_versions").select("id, content").eq("cv_id", cv.id).eq("version_no", cv.latest_version).single();
    if (ver) {
      content = toCvContent(ver.content);
      versionId = ver.id;
    }
  }

  const prefs: MatchPreferences = {
    targetRole: cp.target_role ?? "",
    city: cp.city ?? "",
    workTypes: cp.work_types,
    remoteOk: cp.remote_ok,
  };
  const results = runMatch((jobs ?? []).map(toJob), prefs, content).slice(0, 50);

  const { data, error } = await db.rpc("record_match_run", {
    p_request_id: requestId,
    p_cv_version_id: versionId as string,
    p_preferences: prefs as unknown as Json,
    p_results: results as unknown as Json,
  });
  if (error) {
    if (error.message.startsWith("KOTA_BITTI")) {
      const renew = error.hint ? ` ${fmtDate(error.hint)} tarihinde yenilenecek.` : "";
      return fail(`Bu ay eşleştirme hakkın bitti.${renew} Pro ile ayda 15 hak.`, { code: "KOTA_BITTI" });
    }
    return fromDbError(error);
  }
  revalidatePath("/aday", "layout");
  return ok(toMatchRun(data));
}
