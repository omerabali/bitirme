import { describe, expect, it } from "vitest";
import { createSeedState } from "@/data/seed";
import {
  QuotaError, choosePlan, createJob, newJobsSinceMatch, remainingRuns, runMatching, sampleJobDraft,
  saveJob, setJobStatus, setProfile, setTrackStatus,
} from "./actions";
import type { CandidateProfile } from "./types";

const elif: CandidateProfile = {
  fullName: "Elif Kaya", email: "elif@ornek.com", targetRole: "Ebe", city: "Ankara", workTypes: ["staj"], remoteOk: false,
};
const ready = () => choosePlan(setProfile(createSeedState(), elif), "ucretsiz", new Date("2026-12-07T10:00:00Z"));

describe("eşleştirme ve haklar", () => {
  it("yalnızca Ankara ve staj ilanlarını listeler", () => {
    const s = runMatching(ready(), "r1");
    const ids = s.lastMatch!.results.map((r) => r.jobId);
    expect(ids).toContain("j-ankara-hemsire-staj");
    expect(ids).toContain("j-ankara-backend-staj");
    expect(ids).not.toContain("j-istanbul-ebe");
    expect(ids).not.toContain("j-ankara-ebe-yari");
    expect(ids).not.toContain("j-izmir-ebe-staj");
  });

  it("aynı istek iki kez hak düşmez, kota aşılamaz", () => {
    let s = runMatching(ready(), "r1");
    s = runMatching(s, "r1");
    expect(remainingRuns(s)).toBe(2);
    s = runMatching(runMatching(s, "r2"), "r3");
    expect(remainingRuns(s)).toBe(0);
    expect(() => runMatching(s, "r4")).toThrow(QuotaError);
  });

  it("işverenin yayımladığı Ankara ebelik stajı yeni ilan olarak görünür ve ilk sıraya çıkar", () => {
    let s = runMatching(ready(), "r1");
    const { state } = createJob(s, sampleJobDraft(), "yayinda");
    s = state;
    expect(newJobsSinceMatch(s)).toBe(1);
    s = runMatching(s, "r2");
    const top = s.lastMatch!.results[0];
    const job = s.jobs.find((j) => j.id === top.jobId)!;
    expect(job.title).toBe("Ebelik Stajı (Doğumhane)");
    expect(top.reasons.join(" ")).toMatch(/Ankara ve staj/);
    expect(top.reasons.join(" ")).toMatch(/hedeflediğin “Ebe”/);
    expect(top.reasons.join(" ")).toMatch(/Hasta kabul ve kayıt/);
    expect(top.requirements.find((r) => r.text.startsWith("Hafta içi"))!.state).toBe("bilgi-eksik");
    expect(top.requirements.find((r) => r.text.startsWith("Temel yaşam"))!.state).toBe("cv-de-var");
  });

  it("taslak ve kapalı ilan listelenmez, kapatmak takip kaydını silmez", () => {
    const created = createJob(ready(), sampleJobDraft(), "taslak");
    const job = created.job;
    let s = runMatching(created.state, "r1");
    expect(s.lastMatch!.results.some((r) => r.jobId === job.id)).toBe(false);
    s = setJobStatus(s, job.id, "yayinda");
    s = saveJob(s, job.id);
    s = setJobStatus(s, job.id, "kapali");
    expect(s.tracking).toHaveLength(1);
  });

  it("gönderilen CV sürümü sonradan değişmez", () => {
    let s = saveJob(ready(), "j-ankara-hemsire-staj");
    s = setTrackStatus(s, "j-ankara-hemsire-staj", "basvuruldu", "Ankara Ebelik CV sürüm 2");
    s = setTrackStatus(s, "j-ankara-hemsire-staj", "mulakat", "Ankara Ebelik CV sürüm 3");
    expect(s.tracking[0].cvVersionLabel).toBe("Ankara Ebelik CV sürüm 2");
  });
});
