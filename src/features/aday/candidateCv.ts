import { removeTracking, saveJob, setTrackStatus } from "@/lib/actions";
import type { CvData, CvFinding, DemoState, TrackStatus } from "@/lib/types";

type CandidateState = DemoState & { candidateCvDrafts?: Partial<Record<string, CvData>> };

export function getCvDrafts(state: DemoState) {
  return (state as CandidateState).candidateCvDrafts ?? {};
}

export function cvVersionLabel(cv: CvData) {
  return cv.label + " sürüm " + cv.version;
}

export function saveApplicationDraft(
  state: DemoState,
  jobId: string,
  label: string,
  text: string,
  preferredRecordId?: string,
): CandidateState {
  if (!state.jobs.some((job) => job.id === jobId && job.status === "yayinda")) return state;

  const drafts = getCvDrafts(state);
  const previous = drafts[jobId];
  const base = previous ?? state.cv;
  const experience = base.experience.find((entry) => entry.id === preferredRecordId) ?? base.experience[0];
  const before = experience?.bullets[0] ?? base.summary;
  const draft: CvData = {
    ...base,
    id: previous?.id ?? base.id + "-" + jobId,
    label: previous?.label ?? label,
    version: previous ? previous.version + Number(before !== text) : 1,
    summary: experience ? base.summary : text,
    experience: base.experience.map((entry) => entry.id === experience?.id
      ? { ...entry, bullets: [text, ...entry.bullets.slice(1)] }
      : entry),
  };
  const record = state.tracking.find((item) => item.jobId === jobId);
  const trackingState = !record || (record.status === "kaydedildi" && !record.cvVersionLabel)
    ? setTrackStatus(saveJob(state, jobId), jobId, "hazirlaniyor")
    : state;
  return { ...trackingState, candidateCvDrafts: { ...drafts, [jobId]: draft } };
}

export function toggleSavedJob(state: DemoState, jobId: string): CandidateState {
  const record = state.tracking.find((entry) => entry.jobId === jobId);
  if (!record) return saveJob(state, jobId);
  if (record.status !== "kaydedildi" || record.cvVersionLabel) return state;

  const drafts = getCvDrafts(state);
  if (!drafts[jobId]) return removeTracking(state, jobId);
  const remainingDrafts = { ...drafts };
  delete remainingDrafts[jobId];
  return { ...removeTracking(state, jobId), candidateCvDrafts: remainingDrafts };
}

export function changeApplicationStatus(state: DemoState, jobId: string, status: TrackStatus): DemoState {
  const record = state.tracking.find((entry) => entry.jobId === jobId);
  if (!record || record.status === status) return state;

  const label = cvVersionLabel(getCvDrafts(state)[jobId] ?? state.cv);
  if ((status === "mulakat" || status === "sonuclandi") && !record.cvVersionLabel) {
    const submitted = setTrackStatus(state, jobId, "basvuruldu", label);
    return setTrackStatus(submitted, jobId, status);
  }
  return setTrackStatus(state, jobId, status, label);
}

export function applyCvSuggestion(state: DemoState, finding: CvFinding, before: string, text: string): DemoState {
  const cv = state.cv;
  if (finding.section === "ozet" && cv.summary === before) {
    if (before === text) return state;
    return { ...state, cv: { ...cv, summary: text, version: cv.version + 1 } };
  }

  if (finding.section !== "deneyim" || before === text) return state;
  const record = cv.experience.find(({ id }) => id === finding.recordId);
  const index = record?.bullets.indexOf(before) ?? -1;
  if (!record || index < 0) return state;
  return {
    ...state,
    cv: {
      ...cv,
      version: cv.version + 1,
      experience: cv.experience.map((entry) => entry.id === record.id
        ? { ...entry, bullets: entry.bullets.with(index, text) }
        : entry),
    },
  };
}
