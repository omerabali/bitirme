// Satır → ekran tipi dönüştürücüleri (G2-04). İki panel de aynı dönüştürücüyü kullanır.
import type { Json, Tables } from "./database.types";
import type {
  Application, CandidateProfile, Company, CvContent, CvData, CvFile, CvRecord, CvVersionSummary, Goal, Job, JobSnapshot,
  MatchPreferences, MatchResult, MatchRun, TrackingRecord, UsageSummary,
} from "./types";

const opt = <T,>(v: T | null | undefined) => (v === null ? undefined : v);

/** İlan sorgularında şirket adıyla birlikte seçilecek sütunlar */
export const JOB_SELECT = "*, companies(name)" as const;
type JobRow = Tables<"jobs"> & { companies: { name: string } | null };

export function toJob(r: JobRow): Job {
  return {
    id: r.id,
    companyId: r.company_id,
    companyName: r.companies?.name ?? "",
    title: r.title,
    sector: r.sector,
    city: r.city,
    workType: r.work_type,
    workMode: r.work_mode,
    tasks: r.tasks,
    requirements: r.requirements,
    preferred: r.preferred,
    deadline: opt(r.deadline),
    applyMethod: r.apply_method,
    sourceType: r.source_type,
    sourceUrl: opt(r.source_url),
    externalId: opt(r.external_id),
    status: r.status,
    publishedAt: opt(r.first_published_at),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    demo: r.is_demo || undefined,
  };
}

export function toCompany(r: Tables<"companies">): Company {
  return {
    id: r.id,
    name: r.name,
    sector: r.sector,
    city: r.city,
    about: opt(r.about),
    website: opt(r.website),
    demo: r.is_demo || undefined,
  };
}

export function toCandidateProfile(p: Tables<"profiles">, c: Tables<"candidate_profiles"> | null): CandidateProfile {
  return {
    fullName: p.full_name,
    email: p.email,
    searchStatus: opt(c?.search_status),
    targetRole: c?.target_role ?? "",
    city: c?.city ?? "",
    workTypes: c?.work_types ?? [],
    remoteOk: c?.remote_ok ?? false,
    goals: (c?.goals ?? []) as Goal[],
    onboardingDone: c?.onboarding_done ?? false,
  };
}

/** Bozuk veya eksik içerikten güvenli CV içeriği (eski sürümler yeni alanları taşımayabilir) */
export function toCvContent(j: Json): CvContent {
  const o = (j && typeof j === "object" && !Array.isArray(j) ? j : {}) as Partial<CvContent>;
  const p = (o.personal ?? {}) as Partial<CvContent["personal"]>;
  return {
    personal: { fullName: p.fullName ?? "", email: p.email ?? "", phone: p.phone, city: p.city ?? "", link: p.link },
    summary: o.summary ?? "",
    experience: Array.isArray(o.experience) ? o.experience.map((e) => ({ ...e, bullets: e.bullets ?? [] })) : [],
    education: Array.isArray(o.education) ? o.education : [],
    skills: Array.isArray(o.skills) ? o.skills : [],
    certificates: Array.isArray(o.certificates) ? o.certificates : [],
    template: o.template,
  };
}

export function toCvData(v: Tables<"cv_versions">): CvData {
  return {
    ...toCvContent(v.content),
    id: v.id,
    cvId: v.cv_id,
    version: v.version_no,
    label: v.label,
    createdAt: v.created_at,
    reason: v.reason,
  };
}

export function toCvRecord(r: Tables<"cvs">): CvRecord {
  return { id: r.id, label: r.label, isMain: r.is_main, jobId: opt(r.job_id), latestVersion: r.latest_version, updatedAt: r.updated_at };
}

export function toVersionSummary(v: Pick<Tables<"cv_versions">, "id" | "cv_id" | "version_no" | "label" | "reason" | "created_at">): CvVersionSummary {
  return { id: v.id, cvId: v.cv_id, versionNo: v.version_no, label: v.label, reason: v.reason, createdAt: v.created_at };
}

export const versionLabel = (label: string, no: number) => `${label} sürüm ${no}`;

export function toCvFile(r: Tables<"cv_files">): CvFile {
  return { id: r.id, fileName: r.file_name, sizeBytes: r.size_bytes, status: r.status, storagePath: r.storage_path, createdAt: r.created_at };
}

/** Takip sorgularında kullanılan sürümün adıyla birlikte */
export const TRACKING_SELECT = "*, cv_versions(label, version_no)" as const;
type TrackingRow = Tables<"tracking"> & { cv_versions: { label: string; version_no: number } | null };

export function toTracking(r: TrackingRow): TrackingRecord {
  return {
    id: r.id,
    jobId: r.job_id,
    status: r.status,
    cvVersionId: opt(r.cv_version_id),
    cvVersionLabel: r.cv_versions ? versionLabel(r.cv_versions.label, r.cv_versions.version_no) : undefined,
    applicationId: opt(r.application_id),
    interviewAt: opt(r.interview_at),
    note: opt(r.note),
    archived: r.archived,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function toSnapshot(j: Json): JobSnapshot {
  const o = (j ?? {}) as Partial<JobSnapshot>;
  return {
    title: o.title ?? "",
    companyName: o.companyName ?? "",
    sector: o.sector ?? "",
    city: o.city ?? "",
    workType: o.workType ?? "staj",
    workMode: o.workMode ?? "yerinde",
    tasks: o.tasks ?? [],
    requirements: o.requirements ?? [],
    preferred: o.preferred ?? [],
    deadline: o.deadline ?? null,
    capturedAt: o.capturedAt ?? "",
  };
}

/** İşveren başvuru sorgularında: aday adı ve gönderilen sürüm */
export const APPLICATION_SELECT = "*, profiles(full_name), cv_versions(*)" as const;
type ApplicationRow = Tables<"applications"> & {
  profiles: { full_name: string } | null;
  cv_versions: Tables<"cv_versions"> | null;
};

export function toApplication(r: ApplicationRow): Application {
  const cv = r.cv_versions ? toCvData(r.cv_versions) : undefined;
  return {
    id: r.id,
    jobId: r.job_id,
    candidateId: r.candidate_id,
    candidateName: r.profiles?.full_name ?? cv?.personal.fullName ?? "Aday",
    cvVersionId: r.cv_version_id,
    cv,
    coverLetter: opt(r.cover_letter),
    stage: r.stage,
    result: opt(r.result),
    interviewAt: opt(r.interview_at),
    reasons: r.reasons,
    job: toSnapshot(r.job_snapshot),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function toMatchRun(r: Tables<"match_runs">): MatchRun {
  return {
    id: r.id,
    requestId: r.request_id,
    ranAt: r.created_at,
    cvVersionId: opt(r.cv_version_id),
    preferences: r.preferences as unknown as MatchPreferences,
    results: (r.results as unknown as MatchResult[]) ?? [],
  };
}

type UsageRow = {
  feature: UsageSummary["features"][number]["feature"];
  monthly_limit: number;
  used: number;
  remaining: number;
  plan: UsageSummary["plan"];
  next_plan: UsageSummary["plan"] | null;
  period_start: string;
  period_end: string;
};

export function toUsage(rows: UsageRow[] | null): UsageSummary | null {
  if (!rows?.length) return null;
  const f = rows[0];
  return {
    plan: f.plan,
    nextPlan: opt(f.next_plan),
    periodStart: f.period_start,
    periodEnd: f.period_end,
    features: rows.map((r) => ({ feature: r.feature, limit: r.monthly_limit, used: r.used, remaining: r.remaining })),
  };
}

export const remainingOf = (u: UsageSummary | null, feature: UsageSummary["features"][number]["feature"]) =>
  u?.features.find((f) => f.feature === feature)?.remaining ?? 0;
