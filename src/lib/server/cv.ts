"use server";
// S-10 / S-14 · CV sürümü kaydetme ve eski sürüme dönme (G2-04 fonksiyonu + A2-03 ekranı).
// Her kayıt yeni ve değişmez bir sürümdür; eski sürüm ve onunla yapılmış başvurular etkilenmez (K-12).
import { revalidatePath } from "next/cache";
import { normalizeCv, validateCv } from "../cv";
import { fail, fromDbError, MESSAGES, ok, type Result } from "../errors";
import { toCvContent, toVersionSummary } from "../mappers";
import { serverDb } from "../supabase/server";
import type { Json } from "../database.types";
import type { CvContent, CvVersionReason, CvVersionSummary } from "../types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SaveCvInput = {
  content: CvContent;
  requestId: string;
  cvId?: string;
  jobId?: string;
  reason?: Extract<CvVersionReason, "form" | "oneri" | "ilana-ozel">;
  label?: string;
};

export async function saveCvVersion(input: SaveCvInput): Promise<Result<CvVersionSummary>> {
  if (!UUID.test(input.requestId) || (input.cvId && !UUID.test(input.cvId)) || (input.jobId && !UUID.test(input.jobId))) {
    return fail(MESSAGES.GECERSIZ_GIRDI);
  }
  const fields = validateCv(input.content);
  if (Object.keys(fields).length) return fail("Bazı alanlar eksik veya hatalı. İşaretli alanları düzelt.", { fields, code: "ALAN" });
  const label = input.label?.trim();
  if (label && label.length > 80) return fail("CV adı en fazla 80 karakter olabilir.");

  const db = await serverDb();
  const { data, error } = await db.rpc("save_cv_version", {
    p_content: normalizeCv(input.content) as unknown as Json,
    p_request_id: input.requestId,
    p_reason: input.reason ?? (input.jobId ? "ilana-ozel" : "form"),
    p_cv_id: input.cvId,
    p_job_id: input.cvId ? undefined : input.jobId,
    p_label: label || undefined,
  });
  if (error) return fromDbError(error);
  revalidatePath("/aday", "layout");
  return ok(toVersionSummary(data));
}

/** Eski bir sürümün içeriğiyle aynı CV'de YENİ sürüm açar (eski sürüm değişmez) */
export async function restoreVersion(versionId: string, requestId: string): Promise<Result<CvVersionSummary>> {
  if (!UUID.test(versionId) || !UUID.test(requestId)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const db = await serverDb();
  const { data: v } = await db.from("cv_versions").select("*").eq("id", versionId).maybeSingle();
  if (!v) return fail(MESSAGES.SURUM_BULUNAMADI);
  const { data, error } = await db.rpc("save_cv_version", {
    p_content: toCvContent(v.content) as unknown as Json,
    p_request_id: requestId,
    p_reason: "geri-donus",
    p_cv_id: v.cv_id,
  });
  if (error) return fromDbError(error);
  revalidatePath("/aday", "layout");
  return ok(toVersionSummary(data));
}
