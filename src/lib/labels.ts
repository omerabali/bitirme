import type { JobStatus, TrackStatus, WorkMode, WorkType } from "./types";

export const WORK_TYPE: Record<WorkType, string> = { staj: "Staj", "tam-zamanli": "Tam zamanlı", "yari-zamanli": "Yarı zamanlı" };
export const WORK_MODE: Record<WorkMode, string> = { yerinde: "Yerinde", hibrit: "Hibrit", uzaktan: "Uzaktan" };
export const JOB_STATUS: Record<JobStatus, string> = { taslak: "Taslak", yayinda: "Yayında", kapali: "Kapalı" };
export const TRACK_STATUS: Record<TrackStatus, string> = {
  kaydedildi: "Kaydedildi",
  hazirlaniyor: "Hazırlanıyor",
  basvuruldu: "Başvuruldu",
  mulakat: "Mülakat",
  sonuclandi: "Sonuçlandı",
};

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
