// Ortak veri sözleşmesi. Aday ve işveren ekranları yalnızca bu tipler üzerinden konuşur.
// Supabase’e geçişte tablolar bu tiplere göre kurulacak (bkz. proje ana dokümanı, veri modeli bölümü).

export type WorkType = "staj" | "tam-zamanli" | "yari-zamanli";
export type WorkMode = "yerinde" | "hibrit" | "uzaktan";
export type JobStatus = "taslak" | "yayinda" | "kapali";
/** platform: işveren burada yayımladı · dis-manuel: aday bağlantıyla ekledi · dis-otomatik: kaynak entegrasyonu */
export type JobSource = "platform" | "dis-manuel" | "dis-otomatik";

export interface Company {
  id: string;
  name: string;
  sector: string;
  city: string;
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
  createdAt: string; // ISO
  updatedAt: string;
  demo?: boolean;
}

export interface CandidateProfile {
  fullName: string;
  email: string;
  /** İlk soru: "Hangi meslekte veya pozisyonda çalışmak istiyorsun?" — serbest metin */
  targetRole: string;
  city: string;
  workTypes: WorkType[];
  remoteOk: boolean;
}

export interface CvExperience {
  id: string;
  company: string;
  title: string;
  start: string;
  end?: string;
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

/** Şablondan bağımsız CV içeriği. Yükleme ve sıfırdan oluşturma aynı yapıya çıkar. */
export interface CvData {
  id: string;
  version: number;
  label: string; // ör. "Ana CV" veya "Ankara Ebelik CV"
  personal: { fullName: string; email: string; phone?: string; city: string };
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  skills: string[];
  certificates: CvCertificate[];
  demo?: boolean;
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

export type TrackStatus = "kaydedildi" | "hazirlaniyor" | "basvuruldu" | "mulakat" | "sonuclandi";

export interface TrackingRecord {
  id: string;
  jobId: string;
  status: TrackStatus;
  /** Gönderilen sürüm değişmez kayıttır; sonradan yeni sürüm oluşsa bile bu alan değişmez. */
  cvVersionLabel?: string;
  interviewAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type PlanId = "ucretsiz" | "pro";

export interface PlanDef {
  id: PlanId;
  name: string;
  priceLabel: string;
  monthlyMatchRuns: number;
  features: string[];
}

export interface Usage {
  planId: PlanId;
  periodStart: string; // ISO
  periodEnd: string; // ISO, yenilenme tarihi
  matchRunsUsed: number;
  /** Aynı istek iki kez düşülmesin diye işlenen istek kimlikleri */
  processedRequests: string[];
}

export type RequirementState = "cv-de-var" | "bilgi-eksik";

export interface MatchResult {
  jobId: string;
  score: number; // sıralama için, işe alınma olasılığı DEĞİL
  reasons: string[];
  requirements: { text: string; state: RequirementState; evidence?: string }[];
}

export interface MatchRun {
  requestId: string;
  ranAt: string;
  results: MatchResult[];
}

export interface DemoState {
  schema: 1;
  profile?: CandidateProfile;
  usage?: Usage;
  employerCompanyId: string;
  companies: Company[];
  jobs: Job[];
  cv: CvData;
  analysis: CvAnalysis;
  tracking: TrackingRecord[];
  lastMatch?: MatchRun;
}
