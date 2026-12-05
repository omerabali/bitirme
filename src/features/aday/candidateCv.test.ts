import { describe, expect, it } from "vitest";
import { createSeedState, SAMPLE_EMPLOYER_JOB } from "@/data/seed";
import { applyCvSuggestion, changeApplicationStatus, getCvDrafts, saveApplicationDraft, toggleSavedJob } from "./candidateCv";

const jobId = "j-test-ebelik";
const label = "Ankara Ebelik CV";

function demo() {
  const state = createSeedState();
  const timestamp = "2026-12-05T12:00:00.000Z";
  return {
    ...state,
    jobs: [
      { ...SAMPLE_EMPLOYER_JOB, id: jobId, status: "yayinda" as const, createdAt: timestamp, updatedAt: timestamp },
      ...state.jobs,
    ],
  };
}

describe("Aday CV sürümleri", () => {
  it("taslağı ve hazırlanıyor durumunu birlikte saklar, ana CV’yi korur", () => {
    const state = demo();
    const next = saveApplicationDraft(state, jobId, label, "Örnek staj satırı.", "exp-1");
    const restored = JSON.parse(JSON.stringify(next)) as typeof next;
    expect(getCvDrafts(restored)[jobId]?.experience[0].bullets[0]).toBe("Örnek staj satırı.");
    expect(restored.tracking[0].status).toBe("hazirlaniyor");
    expect(restored.cv).toEqual(state.cv);
  });

  it("taslağı kendi içeriğinden düzenler ve gönderilen ilk sürüm etiketini korur", () => {
    const draft = saveApplicationDraft(demo(), jobId, label, "İlk satır.");
    const sent = changeApplicationStatus(draft, jobId, "mulakat");
    const changedMain = { ...sent, cv: { ...sent.cv, summary: "Yeni ana CV özeti." } };
    const edited = saveApplicationDraft(changedMain, jobId, label, "Düzenlenen satır.");
    expect(getCvDrafts(edited)[jobId]).toMatchObject({ version: 2, summary: draft.cv.summary });
    expect(edited.tracking[0]).toMatchObject({ status: "mulakat", cvVersionLabel: label + " sürüm 1" });
    const reverted = changeApplicationStatus(edited, jobId, "kaydedildi");
    expect(toggleSavedJob(reverted, jobId)).toBe(reverted);
  });

  it("yayından kaldırılan ilana taslak eklemez", () => {
    const state = demo();
    const closed = { ...state, jobs: state.jobs.filter((job) => job.id !== jobId) };
    expect(saveApplicationDraft(closed, jobId, label, "Örnek metin.")).toBe(closed);
  });

  it("bulgu başka bir sekmede güncellenmişse eski satırın üzerine yazmaz", () => {
    const state = demo();
    const finding = state.analysis.findings.find((entry) => entry.section === "ozet")!;
    const edited = applyCvSuggestion(state, finding, state.cv.summary, "Güncel özet.");
    expect(edited.cv.version).toBe(state.cv.version + 1);
    expect(applyCvSuggestion(edited, finding, state.cv.summary, "Eski öneri.")).toBe(edited);
  });
});
