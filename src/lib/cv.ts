// CV içeriği kuralları (docs/03 bölüm 4.3). Form (tarayıcı) ve sunucu işlemi aynı doğrulamayı kullanır.
import type { CvContent } from "./types";

export const CV_LIMITS = { summary: 600, bullet: 300, bullets: 8, skills: 30, skill: 40 } as const;

export const newRecordId = (prefix: string) =>
  `${prefix}-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)}`;

export function emptyCv(personal: Partial<CvContent["personal"]> = {}): CvContent {
  return {
    personal: { fullName: personal.fullName ?? "", email: personal.email ?? "", phone: "", city: personal.city ?? "", link: "" },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    certificates: [],
    template: "varsayilan",
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const YEAR_OR_MONTH = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

/** Boşlukları temizler, boş satırları ve boş kayıtları atar. Kayıt kimlikleri korunur (sürümler arası iz). */
export function normalizeCv(c: CvContent): CvContent {
  const t = (s?: string) => (s ?? "").trim();
  const uniqSkills: string[] = [];
  for (const s of c.skills.map(t).filter(Boolean)) {
    if (!uniqSkills.some((x) => x.toLocaleLowerCase("tr-TR") === s.toLocaleLowerCase("tr-TR"))) uniqSkills.push(s);
  }
  return {
    personal: {
      fullName: t(c.personal.fullName),
      email: t(c.personal.email),
      phone: t(c.personal.phone) || undefined,
      city: t(c.personal.city),
      link: t(c.personal.link) || undefined,
    },
    summary: t(c.summary),
    experience: c.experience
      .map((e) => ({ ...e, company: t(e.company), title: t(e.title), start: t(e.start), end: t(e.end) || undefined, bullets: e.bullets.map(t).filter(Boolean) }))
      .filter((e) => e.company || e.title || e.bullets.length),
    education: c.education
      .map((e) => ({ ...e, school: t(e.school), department: t(e.department), start: t(e.start), end: t(e.end) || undefined, note: t(e.note) || undefined }))
      .filter((e) => e.school || e.department),
    skills: uniqSkills,
    certificates: c.certificates
      .map((x) => ({ ...x, name: t(x.name), issuer: t(x.issuer) || undefined, year: t(x.year) || undefined }))
      .filter((x) => x.name),
    template: c.template ?? "varsayilan",
  };
}

/**
 * Alan adı → hata metni. Boş nesne: geçerli. Anahtarlar formdaki sıraya göredir (ör. "experience.0.company");
 * tamamen boş satırlar hata vermez, kayıtta atılır.
 */
export function validateCv(raw: CvContent): Record<string, string> {
  const t = (s?: string) => (s ?? "").trim();
  const e: Record<string, string> = {};
  const name = t(raw.personal.fullName);
  const link = t(raw.personal.link);
  if (name.length < 2) e["personal.fullName"] = "Ad soyad en az 2 karakter olmalı.";
  if (name.length > 80) e["personal.fullName"] = "Ad soyad en fazla 80 karakter olabilir.";
  if (!EMAIL.test(t(raw.personal.email))) e["personal.email"] = "Geçerli bir e-posta yaz.";
  if (link && !/^https:\/\/\S+\.\S+$/.test(link)) e["personal.link"] = "Bağlantı https:// ile başlamalı.";
  if (t(raw.summary).length > CV_LIMITS.summary) e.summary = `Özet en fazla ${CV_LIMITS.summary} karakter olabilir.`;
  raw.experience.forEach((x, i) => {
    const bullets = x.bullets.map(t).filter(Boolean);
    const [company, title, start, end] = [t(x.company), t(x.title), t(x.start), x.end === undefined ? undefined : t(x.end)];
    if (!company && !title && !bullets.length) return;
    if (!company) e[`experience.${i}.company`] = "Kurum adı zorunlu.";
    if (!title) e[`experience.${i}.title`] = "Unvan zorunlu.";
    if (start && !MONTH.test(start)) e[`experience.${i}.start`] = "Başlangıç ay/yıl olmalı.";
    if (end === "") e[`experience.${i}.end`] = "Bitiş tarihini seç veya “Devam ediyor”u işaretle.";
    else if (end && !MONTH.test(end)) e[`experience.${i}.end`] = "Bitiş ay/yıl olmalı.";
    else if (start && end && end < start) e[`experience.${i}.end`] = "Bitiş, başlangıçtan önce olamaz.";
    if (bullets.length > CV_LIMITS.bullets) e[`experience.${i}.bullets`] = `En fazla ${CV_LIMITS.bullets} madde.`;
    x.bullets.forEach((b, j) => {
      if (t(b).length > CV_LIMITS.bullet) e[`experience.${i}.bullets.${j}`] = `Madde en fazla ${CV_LIMITS.bullet} karakter olabilir.`;
    });
  });
  raw.education.forEach((x, i) => {
    const [school, dep, start, end] = [t(x.school), t(x.department), t(x.start), t(x.end)];
    if (!school && !dep) return;
    if (!school) e[`education.${i}.school`] = "Okul adı zorunlu.";
    if (!dep) e[`education.${i}.department`] = "Bölüm zorunlu.";
    if (start && !YEAR_OR_MONTH.test(start)) e[`education.${i}.start`] = "Yıl olarak yaz (ör. 2023).";
    if (end && !YEAR_OR_MONTH.test(end)) e[`education.${i}.end`] = "Yıl olarak yaz (ör. 2027).";
  });
  const skills = raw.skills.map(t).filter(Boolean);
  if (skills.length > CV_LIMITS.skills) e.skills = `En fazla ${CV_LIMITS.skills} beceri.`;
  if (skills.some((s) => s.length > CV_LIMITS.skill)) e.skills = `Her beceri en fazla ${CV_LIMITS.skill} karakter olabilir.`;
  raw.certificates.forEach((x, i) => {
    const year = t(x.year);
    if (t(x.name) && year && !/^\d{4}$/.test(year)) e[`certificates.${i}.year`] = "Yıl dört haneli olmalı.";
  });
  return e;
}

/** Profil tamamlama (S-41): altı adımdan tamamlananlar */
export function completionSteps(c: CvContent | null, onboardingDone: boolean, analyzed = false) {
  return [
    { key: "kisa-sorular", label: "Kısa sorular", done: onboardingDone },
    { key: "iletisim", label: "İletişim bilgileri", done: !!c && c.personal.fullName.length >= 2 && EMAIL.test(c.personal.email) },
    { key: "deneyim", label: "En az bir deneyim", done: !!c && c.experience.length >= 1 },
    { key: "egitim", label: "Eğitim", done: !!c && c.education.length >= 1 },
    { key: "beceriler", label: "En az 3 beceri", done: !!c && c.skills.length >= 3 },
    { key: "analiz", label: "CV analizi", done: analyzed },
  ];
}
