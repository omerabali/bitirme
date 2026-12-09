import { describe, expect, it } from "vitest";
import { completionSteps, emptyCv, normalizeCv, validateCv } from "./cv";
import { fromDbError } from "./errors";
import type { CvContent } from "./types";

const base = (): CvContent => ({ ...emptyCv({ fullName: "Elif Kaya (örnek)", email: "elif@example.com", city: "Ankara" }) });

describe("CV kuralları (docs/03 bölüm 4.3)", () => {
  it("ad ve e-posta zorunlu", () => {
    const e = validateCv({ ...base(), personal: { fullName: "E", email: "yanlis", city: "" } });
    expect(e["personal.fullName"]).toBeTruthy();
    expect(e["personal.email"]).toBeTruthy();
    expect(validateCv(base())).toEqual({});
  });

  it("deneyimde kurum ve unvan zorunlu; bitiş başlangıçtan önce olamaz", () => {
    const cv = base();
    cv.experience = [{ id: "exp-1", company: "", title: "Stajyer", start: "2025-06", end: "2025-01", bullets: ["Hasta kabulüne destek oldum"] }];
    const e = validateCv(cv);
    expect(e["experience.0.company"]).toBeTruthy();
    expect(e["experience.0.end"]).toContain("önce olamaz");
  });

  it("“Devam ediyor” kaldırılıp tarih seçilmezse uyarır", () => {
    const cv = base();
    cv.experience = [{ id: "exp-1", company: "Klinik (örnek)", title: "Stajyer", start: "2025-06", end: "", bullets: [] }];
    expect(validateCv(cv)["experience.0.end"]).toContain("Devam ediyor");
  });

  it("tamamen boş satırlar hata vermez ve kayıtta atılır; kayıt kimlikleri korunur", () => {
    const cv = base();
    cv.experience = [
      { id: "exp-a", company: " Klinik (örnek) ", title: "Stajyer", start: "2025-02", bullets: ["  Aşı kaydı  ", ""] },
      { id: "exp-b", company: "", title: "", start: "", bullets: [""] },
    ];
    cv.skills = ["Vital bulgu", "vital bulgu", " "];
    expect(validateCv(cv)).toEqual({});
    const n = normalizeCv(cv);
    expect(n.experience).toHaveLength(1);
    expect(n.experience[0]).toMatchObject({ id: "exp-a", company: "Klinik (örnek)", bullets: ["Aşı kaydı"] });
    expect(n.skills).toEqual(["Vital bulgu"]);
  });

  it("bağlantı https olmalı; özet 600 karakteri aşamaz", () => {
    const cv = base();
    cv.personal.link = "http://ornek.com";
    cv.summary = "a".repeat(601);
    const e = validateCv(cv);
    expect(e["personal.link"]).toBeTruthy();
    expect(e.summary).toBeTruthy();
  });

  it("profil tamamlama altı adımdır", () => {
    const steps = completionSteps(base(), true);
    expect(steps).toHaveLength(6);
    expect(steps.filter((s) => s.done).map((s) => s.key)).toEqual(["kisa-sorular", "iletisim"]);
  });
});

describe("hata çevirisi", () => {
  it("veritabanı kodunu Türkçe mesaja çevirir", () => {
    expect(fromDbError({ message: "ZATEN_BASVURDUN" })).toMatchObject({ ok: false, error: "Bu ilana zaten başvurdun.", code: "ZATEN_BASVURDUN" });
    expect(fromDbError({ message: "new row violates row-level security policy", code: "42501" })).toMatchObject({ code: "YETKI_YOK" });
    expect(fromDbError({ message: "dup", code: "23505" }, { duplicate: "Zaten var." })).toMatchObject({ error: "Zaten var." });
  });
});
