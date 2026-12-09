"use server";
// SAHİBİ: Kişi 2 (Kerem) · Aday paneli yazma işlemleri: takip (S-28), dosyalar (S-11, S-13).
// Kullanıcı kimliği hiçbir zaman istemciden alınmaz; oturumdan okunur ve RLS ayrıca denetler.
import { revalidatePath } from "next/cache";
import { fail, fromDbError, MESSAGES, ok, type Result } from "@/lib/errors";
import { getViewer } from "@/lib/session";
import { serverDb, type Db } from "@/lib/supabase/server";
import type { TrackStatus, Viewer } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const refresh = () => revalidatePath("/aday", "layout");

async function candidate(): Promise<{ v: Viewer; db: Db } | Result<never>> {
  const v = await getViewer();
  if (!v) return fail(MESSAGES.GIRIS_GEREKLI);
  if (v.role !== "aday") return fail(MESSAGES.YETKI_YOK);
  return { v, db: await serverDb() };
}

/** Kaydet / kaydı kaldır. Başvurulmuş veya hazırlanan kayıt kaldırılmaz. */
export async function toggleSaved(jobId: string): Promise<Result<{ saved: boolean }>> {
  if (!UUID.test(jobId)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await candidate();
  if ("ok" in c) return c;
  const { data: existing } = await c.db.from("tracking").select("id, status, application_id").eq("job_id", jobId).maybeSingle();
  if (existing) {
    if (existing.application_id || existing.status !== "kaydedildi") {
      return fail("Bu ilan başvuru takibinde; kaydı kaldırmak yerine arşivleyebilirsin.");
    }
    const { error } = await c.db.from("tracking").delete().eq("id", existing.id);
    if (error) return fromDbError(error);
    refresh();
    return ok({ saved: false });
  }
  const { error } = await c.db.from("tracking").insert({ owner_id: c.v.id, job_id: jobId, status: "kaydedildi" });
  if (error) {
    // Çift tık: ikinci istek "zaten kayıtlı"ya düşer; sonuç yine "kaydedildi"
    if (error.code === "23505") return ok({ saved: true });
    if (error.code === "42501" || error.message.includes("row-level")) return fail("Bu ilan artık yayında değil.");
    return fromDbError(error);
  }
  refresh();
  return ok({ saved: true });
}

export async function setTrackingStatus(id: string, status: TrackStatus): Promise<Result> {
  if (!UUID.test(id) || !["kaydedildi", "hazirlaniyor"].includes(status)) return fail(MESSAGES.GECERSIZ_DURUM);
  const c = await candidate();
  if ("ok" in c) return c;
  const { error } = await c.db.from("tracking").update({ status }).eq("id", id);
  if (error) return fromDbError(error);
  refresh();
  return ok(null);
}

export async function setTrackingNote(id: string, note: string): Promise<Result> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const text = note.trim();
  if (text.length > 1000) return fail("Not en fazla 1000 karakter olabilir.");
  const c = await candidate();
  if ("ok" in c) return c;
  const { error } = await c.db.from("tracking").update({ note: text || null }).eq("id", id);
  if (error) return fromDbError(error);
  refresh();
  return ok(null);
}

export async function setArchived(id: string, archived: boolean): Promise<Result> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await candidate();
  if ("ok" in c) return c;
  const { error } = await c.db.from("tracking").update({ archived }).eq("id", id);
  if (error) return fromDbError(error);
  refresh();
  return ok(null);
}

export async function removeTracking(id: string): Promise<Result> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await candidate();
  if ("ok" in c) return c;
  const { data, error } = await c.db.from("tracking").delete().eq("id", id).select("id");
  if (error) return fromDbError(error);
  if (!data?.length) return fail("Başvurulmuş kayıt silinemez; arşivleyebilirsin.");
  refresh();
  return ok(null);
}

/**
 * S-11 · Dosya tarayıcıdan doğrudan depolamaya yüklenir (yol: <kullanıcı>/<rastgele>.pdf), ardından bu işlem
 * bilgisini kaydeder. Kayıt başarısız olursa yüklenen dosya silinir; yarım kayıt kalmaz.
 */
export async function registerFile(input: { path: string; fileName: string; size: number }): Promise<Result<{ id: string }>> {
  const c = await candidate();
  if ("ok" in c) return c;
  const name = input.fileName.trim().slice(0, 200) || "cv.pdf";
  const valid = input.path.startsWith(`${c.v.id}/`) && /\.pdf$/i.test(input.path) && input.size > 0 && input.size <= 5 * 1024 * 1024;
  const { data, error } = valid
    ? await c.db
        .from("cv_files")
        .insert({ owner_id: c.v.id, storage_path: input.path, file_name: name, size_bytes: input.size, mime_type: "application/pdf" })
        .select("id")
        .single()
    : { data: null, error: { message: "GECERSIZ_GIRDI" } };
  if (error || !data) {
    await c.db.storage.from("cv-files").remove([input.path]);
    return error ? fromDbError(error) : fail(MESSAGES.GECERSIZ_GIRDI);
  }
  refresh();
  return ok({ id: data.id });
}

/** S-13 · Silme: önce dosya, sonra kaydı. Silinmiş dosyayı tekrar silmek zararsız. */
export async function deleteFile(id: string): Promise<Result> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await candidate();
  if ("ok" in c) return c;
  const { data: f } = await c.db.from("cv_files").select("storage_path").eq("id", id).maybeSingle();
  if (!f) return ok(null);
  const { error: se } = await c.db.storage.from("cv-files").remove([f.storage_path]);
  if (se) return fail("Dosya silinemedi, tekrar dene.");
  const { error } = await c.db.from("cv_files").delete().eq("id", id);
  if (error) return fromDbError(error);
  refresh();
  return ok(null);
}

/** İndirme: 60 saniyelik imzalı bağlantı. Başka adayın dosyası için RLS bağlantı üretmez. */
export async function fileDownloadUrl(id: string): Promise<Result<string>> {
  if (!UUID.test(id)) return fail(MESSAGES.GECERSIZ_GIRDI);
  const c = await candidate();
  if ("ok" in c) return c;
  const { data: f } = await c.db.from("cv_files").select("storage_path, file_name").eq("id", id).maybeSingle();
  if (!f) return fail("Dosya bulunamadı.");
  const { data, error } = await c.db.storage.from("cv-files").createSignedUrl(f.storage_path, 60, { download: f.file_name });
  if (error || !data) return fail("İndirme bağlantısı oluşturulamadı, tekrar dene.");
  return ok(data.signedUrl);
}
