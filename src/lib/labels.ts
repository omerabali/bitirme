import type { ApplicationResult, ApplicationStage, CvSectionKey, JobStatus, PlanId, TrackStatus, WorkMode, WorkType } from "./types";

export const WORK_TYPE: Record<WorkType, string> = { staj: "Staj", "tam-zamanli": "Tam zamanlı", "yari-zamanli": "Yarı zamanlı" };
export const WORK_MODE: Record<WorkMode, string> = { yerinde: "Yerinde", hibrit: "Hibrit", uzaktan: "Uzaktan" };
export const JOB_STATUS: Record<JobStatus, string> = { taslak: "Taslak", yayinda: "Yayında", incelemede: "İncelemede", kapali: "Kapalı" };
export const TRACK_STATUS: Record<TrackStatus, string> = {
  kaydedildi: "Kaydedildi",
  hazirlaniyor: "Hazırlanıyor",
  basvuruldu: "Başvuruldu",
  mulakat: "Mülakat",
  sonuclandi: "Sonuçlandı",
};
export const STAGE: Record<ApplicationStage, string> = {
  yeni: "Yeni",
  incelemede: "İncelemede",
  mulakat: "Mülakat",
  sonuclandi: "Sonuçlandı",
  "geri-cekildi": "Geri çekildi",
};
export const RESULT: Record<ApplicationResult, string> = { olumlu: "Olumlu", olumsuz: "Olumsuz" };
export const PLAN_NAME: Record<PlanId, string> = { ucretsiz: "Ücretsiz", pro: "Pro (örnek)" };

const TZ = "Europe/Istanbul";

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });

export const fmtSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

export const cvSections: Record<CvSectionKey, string> = {
  genel: "Genel",
  ozet: "Özet",
  deneyim: "Deneyim",
  egitim: "Eğitim",
  beceriler: "Beceriler",
  sertifikalar: "Sertifikalar",
};
