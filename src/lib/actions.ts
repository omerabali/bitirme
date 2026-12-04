// Saf durum işlemleri: (durum, girdi) -> yeni durum. Testler ve localStorage deposu bunları kullanır.
// Supabase’e geçişte aynı işlemler sunucu tarafına (route handler / RPC) taşınacak.
import { PLANS, SAMPLE_EMPLOYER_JOB } from "@/data/seed";
import { filterJobs, runMatch } from "./match";
import type { CandidateProfile, DemoState, Job, JobStatus, PlanId, TrackStatus } from "./types";

export class QuotaError extends Error {
  constructor(public remaining: number) {
    super("Bu dönemdeki eşleştirme hakkın bitti.");
  }
}

const now = () => new Date().toISOString();
export const newId = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

export function planOf(state: DemoState) {
  return PLANS.find((p) => p.id === state.usage?.planId) ?? PLANS[0];
}

export function remainingRuns(state: DemoState): number {
  if (!state.usage) return 0;
  return Math.max(0, planOf(state).monthlyMatchRuns - state.usage.matchRunsUsed);
}

export function setProfile(state: DemoState, profile: CandidateProfile): DemoState {
  return { ...state, profile };
}

export function choosePlan(state: DemoState, planId: PlanId, at = new Date()): DemoState {
  const end = new Date(at);
  end.setMonth(end.getMonth() + 1);
  const keepUsed = state.usage?.matchRunsUsed ?? 0;
  return {
    ...state,
    usage: {
      planId,
      periodStart: at.toISOString(),
      periodEnd: end.toISOString(),
      matchRunsUsed: keepUsed,
      processedRequests: state.usage?.processedRequests ?? [],
    },
  };
}

/**
 * Eşleştirme çalıştırır ve 1 hak düşer.
 * - Aynı requestId tekrar gelirse hak yeniden düşmez, önceki sonuç korunur.
 * - Hak yoksa QuotaError fırlatır, durum değişmez.
 * - Hesaplama hata verirse hak düşmez (önce hesapla, sonra kesinleştir).
 */
export function runMatching(state: DemoState, requestId: string): DemoState {
  if (!state.profile || !state.usage) throw new Error("Önce kısa soruları ve plan seçimini tamamla.");
  if (state.usage.processedRequests.includes(requestId)) return state;
  const left = remainingRuns(state);
  if (left <= 0) throw new QuotaError(0);
  const results = runMatch(state.jobs, state.profile, state.cv); // hata olursa buraya kadar hiçbir şey yazılmadı
  return {
    ...state,
    lastMatch: { requestId, ranAt: now(), results },
    usage: {
      ...state.usage,
      matchRunsUsed: state.usage.matchRunsUsed + 1,
      processedRequests: [...state.usage.processedRequests.slice(-49), requestId],
    },
  };
}

/** Tercihlere uyan ama son eşleştirme listesinde olmayan yayındaki ilan sayısı (listeye bakmak hak harcamaz) */
export function newJobsSinceMatch(state: DemoState): number {
  if (!state.lastMatch || !state.profile) return 0;
  const seen = new Set(state.lastMatch.results.map((r) => r.jobId));
  return filterJobs(state.jobs, state.profile).filter((j) => !seen.has(j.id)).length;
}

export type JobDraft = Omit<Job, "id" | "createdAt" | "updatedAt" | "status" | "companyId" | "companyName" | "sourceType" | "applyMethod">;

export function createJob(state: DemoState, draft: JobDraft, status: JobStatus = "taslak"): { state: DemoState; job: Job } {
  const company = state.companies.find((c) => c.id === state.employerCompanyId)!;
  const t = now();
  const job: Job = {
    ...draft,
    id: newId("j"),
    companyId: company.id,
    companyName: company.name,
    sourceType: "platform",
    applyMethod: "platform",
    status,
    createdAt: t,
    updatedAt: t,
  };
  return { state: { ...state, jobs: [job, ...state.jobs] }, job };
}

export function updateJob(state: DemoState, id: string, patch: Partial<JobDraft>): DemoState {
  return { ...state, jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...patch, updatedAt: now() } : j)) };
}

/** Kapatmak başvuru ve takip kayıtlarını silmez. */
export function setJobStatus(state: DemoState, id: string, status: JobStatus): DemoState {
  return { ...state, jobs: state.jobs.map((j) => (j.id === id ? { ...j, status, updatedAt: now() } : j)) };
}

export function sampleJobDraft(): JobDraft {
  const s = SAMPLE_EMPLOYER_JOB;
  return structuredClone({
    title: s.title, sector: s.sector, city: s.city, workType: s.workType, workMode: s.workMode,
    tasks: s.tasks, requirements: s.requirements, preferred: s.preferred, deadline: s.deadline, demo: s.demo,
  });
}

export function saveJob(state: DemoState, jobId: string): DemoState {
  if (state.tracking.some((t) => t.jobId === jobId)) return state;
  const t = now();
  return {
    ...state,
    tracking: [{ id: newId("t"), jobId, status: "kaydedildi", createdAt: t, updatedAt: t }, ...state.tracking],
  };
}

export function removeTracking(state: DemoState, jobId: string): DemoState {
  return { ...state, tracking: state.tracking.filter((t) => t.jobId !== jobId) };
}

export function setTrackStatus(state: DemoState, jobId: string, status: TrackStatus, cvVersionLabel?: string): DemoState {
  return {
    ...state,
    tracking: state.tracking.map((t) =>
      t.jobId === jobId
        ? {
            ...t,
            status,
            // Gönderilen sürüm bir kez yazılır, sonra değişmez
            cvVersionLabel: t.cvVersionLabel ?? (status === "basvuruldu" ? cvVersionLabel : undefined),
            updatedAt: now(),
          }
        : t,
    ),
  };
}
