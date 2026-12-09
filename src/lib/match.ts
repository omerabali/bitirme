// İlk prototip eşleştirmesi: tercihlere göre filtrele, anahtar kelimeyle sırala, gerekçe üret.
// Gerçek üründe sıralama pgvector ile anlamsal karşılaştırmaya geçecek; arayüz bu çıktı tipini kullanmaya devam eder.
import type { CvContent, Job, MatchPreferences, MatchResult } from "./types";

const STOP = new Set([
  "ve", "ile", "veya", "bir", "bu", "için", "olarak", "en", "az", "de", "da", "olmak", "olan", "gibi",
  "the", "and", "or", "of", "to", "in",
]);

const WORK_TYPE_LABEL: Record<string, string> = {
  staj: "staj",
  "tam-zamanli": "tam zamanlı",
  "yari-zamanli": "yarı zamanlı",
};

/** Türkçe küçük harf, noktalama temizliği ve kaba kök: ilk 5 harf. */
export function tokens(text: string): string[] {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.slice(0, 5));
}

function overlap(a: string[], b: Set<string>): number {
  let n = 0;
  for (const w of new Set(a)) if (b.has(w)) n++;
  return n;
}

export function filterJobs(jobs: Job[], profile: MatchPreferences): Job[] {
  const city = profile.city.trim().toLocaleLowerCase("tr-TR");
  return jobs.filter((j) => {
    if (j.status !== "yayinda") return false;
    const cityOk = !city || j.city.toLocaleLowerCase("tr-TR") === city || (profile.remoteOk && j.workMode === "uzaktan");
    const typeOk = profile.workTypes.length === 0 || profile.workTypes.includes(j.workType);
    return cityOk && typeOk;
  });
}

function cvLines(cv: CvContent): string[] {
  return [
    cv.summary,
    ...cv.experience.flatMap((e) => [e.title, ...e.bullets]),
    ...cv.education.map((e) => `${e.department} ${e.note ?? ""}`),
    ...cv.skills,
    ...cv.certificates.map((c) => c.name),
  ].filter(Boolean);
}

/** Zorunlu şart, CV'de şartla en az 2 ortak kök içeren bir satır varsa "CV’de var" (kanıt satırıyla) */
export function checkRequirements(requirements: string[], cv: CvContent): MatchResult["requirements"] {
  const lines = cvLines(cv);
  return requirements.map((text) => {
    const rt = new Set(tokens(text));
    const ev = lines.find((l) => overlap(tokens(l), rt) >= 2);
    return ev ? { text, state: "cv-de-var" as const, evidence: ev } : { text, state: "bilgi-eksik" as const };
  });
}

export function scoreJob(job: Job, profile: MatchPreferences, cv: CvContent): MatchResult {
  const lines = cvLines(cv);
  const cvTok = new Set(lines.flatMap(tokens));
  const roleTok = tokens(profile.targetRole);

  // "Ebe" ile "Ebelik" gibi kısa kökler: başlangıçtan eşleşme yeterli
  const titleTok = tokens(job.title);
  const titleHit = roleTok.filter((r) => titleTok.some((t) => t.startsWith(r) || r.startsWith(t))).length;
  const taskHits = job.tasks.map((t) => overlap(tokens(t), cvTok));
  const reqHits = job.requirements.map((r) => overlap(tokens(r), cvTok));
  const score = titleHit * 5 + taskHits.reduce((a, b) => a + b, 0) * 2 + reqHits.reduce((a, b) => a + b, 0);

  const reasons: string[] = [];
  const prefs = [job.city, WORK_TYPE_LABEL[job.workType]].join(" ve ");
  reasons.push(`${prefs} tercihlerine uyuyor.`);
  if (titleHit > 0) reasons.push(`Pozisyon, hedeflediğin “${profile.targetRole}” ile örtüşüyor.`);

  // En güçlü görev-CV satırı eşleşmesini gerekçe olarak göster
  let best: { line: string; task: string; n: number } | undefined;
  for (const task of job.tasks) {
    const tt = new Set(tokens(task));
    for (const line of lines) {
      const n = overlap(tokens(line), tt);
      if (n >= 2 && (!best || n > best.n)) best = { line, task, n };
    }
  }
  if (best) reasons.push(`CV’ndeki “${best.line}” maddesi ilan görevlerinden biriyle örtüşüyor.`);

  const requirements = checkRequirements(job.requirements, cv);

  return { jobId: job.id, score, reasons, requirements };
}

export function runMatch(jobs: Job[], profile: MatchPreferences, cv: CvContent): MatchResult[] {
  return filterJobs(jobs, profile)
    .map((j) => scoreJob(j, profile, cv))
    .sort((a, b) => b.score - a.score);
}
