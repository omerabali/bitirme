// Ortak veri sözleşmesi (G2-04). Aday ve işveren ekranları yalnızca bu tipler üzerinden konuşur.
// Veritabanı satırları src/lib/mappers.ts'teki dönüştürücülerle bu tiplere çevrilir; ekran kodu satır tipini görmez.
// Alan eklemek veya anlamını değiştirmek yalnızca Ömer'in PR'ıyla olur (K-19).
import type { Enums } from "./database.types";

export type Role = Enums<"user_role">;
export type WorkType = Enums<"work_type">;
export type WorkMode = Enums<"work_mode">;
export type JobStatus = Enums<"job_status">;
/** platform: işveren burada yayımladı · dis-manuel: aday bağlantıyla ekledi · dis-otomatik: kaynak entegrasyonu */
export type JobSource = Enums<"job_source">;
export type TrackStatus = Enums<"track_status">;
export type ApplicationStage = Enums<"application_stage">;
export type ApplicationResult = Enums<"application_result">;
export type PlanId = Enums<"plan_id">;
export type CreditFeature = Enums<"credit_feature">;
export type SearchStatus = Enums<"search_status">;
export type CvVersionReason = Enums<"cv_version_reason">;
export type FileStatus = Enums<"file_status">;
export type Goal = "ilan-bulmak" | "cv-guclendirmek" | "basvuru-duzeni" | "mulakat-hazirlik";

export interface Viewer {
  id: string;
  role: Role;
  fullName: string;
  email: string;
}

export interface Company {
  id: string;
  name: string;
  sector: string;
  city: string;
  about?: string;
  website?: string;
  demo?: boolean;
}

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  sector: string;
  city: string;
  workType: WorkType;
  workMode: WorkMode;
  tasks: string[];
  requirements: string[];
  preferred: string[];
  deadline?: string; // YYYY-MM-DD
  applyMethod: "platform" | "dis-baglanti";
  sourceType: JobSource;
  sourceUrl?: string;
  externalId?: string;
  status: JobStatus;
  publishedAt?: string; // ISO, ilk yayın
  createdAt: string; // ISO
  updatedAt: string;
  demo?: boolean;
}

/** İlan formu (sihirbaz) alanları */
export type JobDraft = Pick<Job, "title" | "sector" | "city" | "workType" | "workMode" | "tasks" | "requirements" | "preferred" | "deadline">;

export interface CandidateProfile {
  fullName: string;
  email: string;
  searchStatus?: SearchStatus;
  /** "Hangi meslekte veya pozisyonda çalışmak istiyorsun?" — serbest metin */
  targetRole: string;
  city: string;
  workTypes: WorkType[];
  remoteOk: boolean;
  goals: Goal[];
  onboardingDone: boolean;
}

export interface CvExperience {
  id: string;
  company: string;
  title: string;
  start: string; // YYYY-MM
  end?: string; // YYYY-MM; boşsa devam ediyor
  bullets: string[];
}

export interface CvEducation {
  id: string;
  school: string;
  department: string;
  start: string;
  end?: string;
  note?: string;
}

export interface CvCertificate {
  id: string;
  name: string;
  issuer?: string;
  year?: string;
}

export type CvTemplate = "varsayilan" | "kompakt" | "vurgulu";

/** Şablondan bağımsız CV içeriği (cv_versions.content). Yükleme ve sıfırdan oluşturma aynı yapıya çıkar. */
export interface CvContent {
  personal: { fullName: string; email: string; phone?: string; city: string; link?: string };
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  skills: string[];
  certificates: CvCertificate[];
  template?: CvTemplate;
}

/** Ekranda gösterilen CV: içerik + hangi CV'nin hangi sürümü olduğu */
export interface CvData extends CvContent {
  id: string; // sürüm kimliği (örnek veride metin)
  cvId?: string;
  version: number;
  label: string; // ör. "Ana CV" veya "Ebelik Stajı CV"
  createdAt?: string;
  reason?: CvVersionReason;
  demo?: boolean;
}

export interface CvRecord {
  id: string;
  label: string;
  isMain: boolean;
  jobId?: string;
  latestVersion: number;
  updatedAt: string;
}

export interface CvVersionSummary {
  id: string;
  cvId: string;
  versionNo: number;
  label: string;
  reason: CvVersionReason;
  createdAt: string;
}

export interface CvFile {
  id: string;
  fileName: string;
  sizeBytes: number;
  status: FileStatus;
  storagePath: string;
  createdAt: string;
}

export type CvSectionKey = "ozet" | "deneyim" | "egitim" | "beceriler" | "sertifikalar" | "genel";
export type Priority = "yuksek" | "orta" | "dusuk";

export interface CvFinding {
  id: string;
  section: CvSectionKey;
  recordId?: string;
  quote?: string; // ilgili metin aralığı
  title: string;
  reason: string;
  priority: Priority;
  /** Bilgi eksikse Ask AI’nin soracağı soru; yoksa doğrudan Fix AI */
  askQuestion?: string;
}

export interface CvAnalysis {
  cvId: string;
  overall: number; // 0-100, genel CV kalitesi
  atsReadable: boolean; // PDF’in ATS açısından okunabilirliği (ayrı sonuç)
  sections: { section: CvSectionKey; score: number; note: string }[];
  findings: CvFinding[];
  createdAt: string;
  demo?: boolean;
}

export interface TrackingRecord {
  id: string;
  jobId: string;
  status: TrackStatus;
  /** Gönderilen sürüm değişmez kayıttır; sonradan yeni sürüm oluşsa bile bu alan değişmez. */
  cvVersionId?: string;
  /** Ekranda: "Ana CV sürüm 1" */
  cvVersionLabel?: string;
  applicationId?: string;
  interviewAt?: string;
  note?: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Ortak başvuru tanımı: aday tarafı takip üzerinden, işveren tarafı bu kayıt üzerinden okur (docs/03 bölüm 7.7). */
export interface JobSnapshot {
  title: string;
  companyName: string;
  sector: string;
  city: string;
  workType: WorkType;
  workMode: WorkMode;
  tasks: string[];
  requirements: string[];
  preferred: string[];
  deadline?: string | null;
  capturedAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  cvVersionId: string;
  cv?: CvData; // yalnızca gönderilen sürüm
  coverLetter?: string;
  stage: ApplicationStage;
  result?: ApplicationResult;
  interviewAt?: string;
  reasons: string[];
  job: JobSnapshot;
  createdAt: string;
  updatedAt: string;
}

export interface PlanDef {
  id: PlanId;
  name: string;
  priceLabel: string;
  monthlyMatchRuns: number;
  features: string[];
}

export interface FeatureUsage {
  feature: CreditFeature;
  limit: number;
  used: number;
  remaining: number;
}

/** Aktif dönem ve özellik başına kalan haklar (S-06) */
export interface UsageSummary {
  plan: PlanId;
  nextPlan?: PlanId;
  periodStart: string;
  periodEnd: string; // yenilenme tarihi
  features: FeatureUsage[];
}

export type RequirementState = "cv-de-var" | "bilgi-eksik";

export interface MatchResult {
  jobId: string;
  score: number; // sıralama için, işe alınma olasılığı DEĞİL
  reasons: string[];
  requirements: { text: string; state: RequirementState; evidence?: string }[];
}

export interface MatchPreferences {
  targetRole: string;
  city: string;
  workTypes: WorkType[];
  remoteOk: boolean;
}

export interface MatchRun {
  id: string;
  requestId: string;
  ranAt: string;
  cvVersionId?: string;
  preferences: MatchPreferences;
  results: MatchResult[];
}
