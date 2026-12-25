import { describe, expect, it } from "vitest";
import { BOY, durakYeri, PLAN, saatYaz, SON_DURAK, ton, VAKIT_BASI, vakitBul, yerBul } from "./yol";
import { BASVURULAR, ilanSirasi, kacSart, kagittaki, KISILER, mahalleSirasi, sariSatir, SECENEKLER, tutan } from "./veri";

describe("açılış: kaydırma planı", () => {
  it("parçalar boşluksuz dizilir ve bütün boyu kaplar", () => {
    PLAN.forEach((p, i) => {
      expect(p.son).toBeGreaterThan(p.bas);
      if (i) expect(p.bas).toBe(PLAN[i - 1].son);
    });
    expect(PLAN[PLAN.length - 1].son).toBe(BOY);
  });

  it("konum hiç geri gitmez, 0'dan son durağa varır", () => {
    let onceki = -1;
    for (let s = 0; s <= BOY; s += BOY / 500) {
      const { konum } = yerBul(s);
      expect(konum).toBeGreaterThanOrEqual(onceki);
      onceki = konum;
    }
    expect(yerBul(0).konum).toBe(0);
    expect(yerBul(BOY + 5).konum).toBe(SON_DURAK);
  });

  it("durağa git, o durakta durur", () => {
    for (let i = 0; i <= SON_DURAK; i++) expect(yerBul(durakYeri(i)).konum).toBe(i);
  });

  it("saat 19.30'da başlar, gece yarısını geçer, 09.15'te biter", () => {
    expect(saatYaz(yerBul(0))).toBe("19.30");
    expect(saatYaz(yerBul(durakYeri(4)))).toBe("00.40");
    expect(saatYaz(yerBul(BOY))).toBe("09.15");
  });

  it("akşam, gece ve sabah sırayla gelir", () => {
    expect([0, 4, 5, 6, 10].map(vakitBul)).toEqual(["aksam", "gece", "gece", "sabah", "sabah"]);
    expect(VAKIT_BASI[0]).toBeGreaterThan(0);
    expect(VAKIT_BASI[1]).toBeGreaterThan(VAKIT_BASI[0]);
  });

  it("yazının arkasındaki perde akşam ve sabah aynı açıklıkta, gece koyudur", () => {
    const isik = (k: number) => ton(k).split(",").reduce((a, x) => a + Number(x), 0) / 3;
    [0, 1, 2, 3, 6, 7, 8, 9, 10].forEach((k) => expect(isik(k)).toBeGreaterThan(215));
    [4, 5].forEach((k) => expect(isik(k)).toBeLessThan(70));
    expect(Math.abs(isik(0) - isik(10))).toBeLessThan(10);
  });
});

describe("açılış: kişiler ve ilanlar", () => {
  it.each(SECENEKLER)("%s: şartların dayandığı satırlar gerçekten CV'dedir", (id) => {
    const k = KISILER[id];
    k.sart.forEach(([, s]) => s !== null && expect(k.cv[s]).toBeTruthy());
    expect(k.cv).toContain(sariSatir(k));
    // eksik şart varsa adayın ekleyebileceği bir satır da vardır
    expect(k.sart.some(([, s]) => s === null)).toBe(k.ekle !== "");
    expect(kacSart(tutan(k))).toMatch(/^3 şartın /);
  });

  it.each(SECENEKLER)("%s: kâğıtta ve ilana özel sürümde satır eklenmez, eksilmez", (id) => {
    const k = KISILER[id];
    expect([...kagittaki(k).satirlar].sort()).toEqual([...k.cv].sort());
    expect(kagittaki(k).satirlar[1]).toBe(sariSatir(k));
    expect([...ilanSirasi(k)].sort()).toEqual([0, 1, 2, 3]);
    expect(mahalleSirasi(id)[0]).toBe(id);
    expect(new Set(mahalleSirasi(id)).size).toBe(6);
  });

  it("sabahki ikinci durakta her zaman eksik bir şart gösterilebilir", () => {
    [null, ...SECENEKLER].forEach((id) => expect(KISILER[mahalleSirasi(id)[1]].ekle).not.toBe(""));
  });

  it("hikâyede hep başka bir meslek vardır: altı kişi, altı yüz, sabah üç ayrı kapı", () => {
    expect(new Set(SECENEKLER.map((id) => KISILER[id].portre)).size).toBe(6);
    expect(mahalleSirasi(null)).toEqual(["anaokulu", "firin", "servis", "santiye", "kuafor", "klinik"]);
  });

  it("başvurularda her şartın karşılığı ya bir satırdır ya boştur", () => {
    BASVURULAR.aday.forEach((a) => expect(a.satir).toHaveLength(BASVURULAR.sart.length));
  });
});
