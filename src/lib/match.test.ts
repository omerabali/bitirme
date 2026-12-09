import { describe, expect, it } from "vitest";
import { SAMPLE_CV, SEED } from "@/data/seed";
import { checkRequirements, filterJobs, runMatch, tokens } from "./match";
import type { MatchPreferences } from "./types";

const ebe: MatchPreferences = { targetRole: "Ebe", city: "Ankara", workTypes: ["staj"], remoteOk: false };

describe("eşleştirme (kelime tabanlı, sürüm 1)", () => {
  it("Türkçe küçük harf ve 5 harflik kök kullanır", () => {
    expect(tokens("İLAN Ebelik, Doğumhane!")).toEqual(["ilan", "ebeli", "doğum"]);
  });

  it("yalnızca yayındaki ve tercihlere uyan ilanları süzer", () => {
    const jobs = filterJobs(SEED.jobs, ebe);
    expect(jobs.length).toBeGreaterThan(0);
    expect(jobs.every((j) => j.status === "yayinda" && j.city === "Ankara" && j.workType === "staj")).toBe(true);
  });

  it("uzaktan açıksa başka şehirdeki uzaktan ilanları da alır", () => {
    const withRemote = filterJobs(SEED.jobs, { ...ebe, remoteOk: true, workTypes: [] });
    expect(withRemote.some((j) => j.workMode === "uzaktan" && j.city !== "Ankara")).toBe(true);
  });

  it("hedef pozisyonla örtüşen ilanı öne alır ve gerekçe yazar", () => {
    const [first] = runMatch(SEED.jobs, ebe, SAMPLE_CV);
    const job = SEED.jobs.find((j) => j.id === first.jobId)!;
    expect(job.title.toLocaleLowerCase("tr-TR")).toMatch(/ebe/);
    expect(first.reasons[0]).toContain("tercihlerine uyuyor");
  });

  it("şartı CV satırıyla kanıtlar; yoksa bilgi eksik der", () => {
    const r = checkRequirements(["Temel yaşam desteği eğitimi almış olmak", "B sınıfı ehliyet sahibi olmak"], SAMPLE_CV);
    expect(r[0].state).toBe("cv-de-var");
    expect(r[0].evidence).toBeTruthy();
    expect(r[1].state).toBe("bilgi-eksik");
  });

  it("CV boşken de çalışır (yalnızca tercih ve başlık)", () => {
    const empty = { personal: { fullName: "", email: "", city: "" }, summary: "", experience: [], education: [], skills: [], certificates: [] };
    const results = runMatch(SEED.jobs, ebe, empty);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.requirements.every((q) => q.state === "bilgi-eksik"))).toBe(true);
  });
});
