// Sunucu işlemlerinin ortak sonuç ve hata biçimi (G2-04; docs/03 bölüm 7 ve 13).
// Veritabanı fonksiyonları hatayı mesajın başında BÜYÜK_HARF koduyla döndürür; burada Türkçe metne çevrilir.

export type Result<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string; fields?: Record<string, string> };

export const ok = <T,>(data: T): Result<T> => ({ ok: true, data });
export const fail = (error: string, extra: { code?: string; fields?: Record<string, string> } = {}): Result<never> => ({
  ok: false,
  error,
  ...extra,
});

export const MESSAGES: Record<string, string> = {
  GIRIS_GEREKLI: "Oturumun sona erdi. Tekrar giriş yap.",
  YETKI_YOK: "Bu işlem için yetkin yok.",
  PLAN_YOK: "Önce bir plan seç.",
  KOTA_BITTI: "Bu ay eşleştirme hakkın bitti.",
  ZATEN_BASVURDUN: "Bu ilana zaten başvurdun.",
  ILAN_KAPALI: "Bu ilan başvuruya kapandı.",
  ILAN_BULUNAMADI: "İlan bulunamadı.",
  SURUM_BULUNAMADI: "Seçtiğin CV sürümü bulunamadı.",
  CV_BULUNAMADI: "CV bulunamadı.",
  GECERSIZ_CV: "CV’de ad soyad ve geçerli bir e-posta zorunlu.",
  GECERSIZ_GIRDI: "Girdiğin bilgilerden biri kurallara uymuyor.",
  GECERSIZ_DURUM: "Bu durum değişikliği yapılamaz.",
  DEGISMEZ: "Kaydedilmiş sürüm değiştirilemez; yeni sürüm kaydet.",
  ILAN_GUNLUK_SINIR: "Bir günde en fazla 10 yeni ilan oluşturabilirsin. Yarın tekrar dene.",
  YAYIN_SINIRI: "Aynı anda en fazla 20 ilan yayında olabilir. Önce bir ilanı kapat.",
  SON_TARIH_GECMIS: "Son başvuru tarihi bugünden önce olamaz.",
  BASVURULU_ILAN_TASLAK_OLAMAZ: "Başvuru almış ilan taslağa alınamaz; istersen kapatabilirsin.",
  BASVURU_DURUMU_ISVERENDE: "Platform başvurusunda durumu işveren günceller.",
};

type DbError = { message?: string; code?: string; details?: string | null; hint?: string | null } | null | undefined;

/** Veritabanı hatasından kullanıcıya gösterilecek sonucu üretir. `context` 23505 (tekrar) gibi durumlara anlam verir. */
export function fromDbError(e: DbError, context: { duplicate?: string } = {}): Result<never> {
  const message = e?.message ?? "";
  const code = Object.keys(MESSAGES).find((k) => message.startsWith(k));
  if (code) return fail(MESSAGES[code], { code });
  if (e?.code === "23505") return fail(context.duplicate ?? "Bu kayıt zaten var.", { code: "TEKRAR" });
  if (e?.code === "23514" || e?.code === "22P02" || e?.code === "22001") return fail(MESSAGES.GECERSIZ_GIRDI, { code: "GECERSIZ_GIRDI" });
  if (e?.code === "42501" || /row-level security/i.test(message)) return fail(MESSAGES.YETKI_YOK, { code: "YETKI_YOK" });
  return unexpected(e);
}

/** Beklenmeyen hata: kullanıcıya hata kimliği, sunucu günlüğüne ayrıntı */
export function unexpected(e: unknown): Result<never> {
  const id = Math.random().toString(36).slice(2, 8).toUpperCase();
  console.error(`[ProofCV hata ${id}]`, e);
  return fail(`Beklenmeyen bir hata oldu. Tekrar dene; sürerse bu kodu ilet: ${id}`, { code: "BEKLENMEYEN" });
}
