"use server";
// S-32 · Platform başvurusu (G2-04 fonksiyonu + A2-05 penceresi).
// Tek işlemde: başvuru (ilan kopyasıyla) + takip "Başvuruldu" + gönderilen sürümün kilitlenmesi.
import { revalidatePath } from "next/cache";
import { fail, fromDbError, MESSAGES, ok, type Result } from "../errors";
import { serverDb } from "../supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function applyToJob(input: { jobId: string; versionId: string; requestId: string; coverLetter?: string }): Promise<Result<{ id: string }>> {
  if (![input.jobId, input.versionId, input.requestId].every((x) => UUID.test(x))) return fail(MESSAGES.GECERSIZ_GIRDI);
  const letter = input.coverLetter?.trim() ?? "";
  if (letter.length > 3000) return fail("Ön yazı en fazla 3000 karakter olabilir.", { fields: { coverLetter: "En fazla 3000 karakter." } });
  const db = await serverDb();
  const { data, error } = await db.rpc("apply_to_job", {
    p_job_id: input.jobId,
    p_cv_version_id: input.versionId,
    p_request_id: input.requestId,
    p_cover_letter: letter || undefined,
  });
  if (error) return fromDbError(error);
  revalidatePath("/aday", "layout");
  return ok({ id: data.id });
}
