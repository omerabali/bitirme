"use client";
// Açılış ve giriş ekranlarındaki ürün gösterimleri. Kişi, kurum ve ilanlar örnek veridir.
// İmza hareketi: ilanın şartları sırayla okunur; CV’de kanıtı olan şartın dairesi dolar, kanıt satırı işaretlenir.
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Avatar } from "@/components/kit";
import { Isaret } from "@/components/motion";

export const ORNEK = {
  ilan: "Ebelik Stajı (Doğumhane)",
  kurum: "Çankaya Doğum Merkezi (örnek)",
  yer: "Ankara · Staj · Yerinde",
  aday: "Zeynep Kaya (örnek)",
  sartlar: [
    { s: "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak", kanit: 1 },
    { s: "Temel yaşam desteği eğitimi almış olmak", kanit: 3 },
    { s: "Hafta içi en az 3 gün staja katılabilmek", kanit: -1 },
  ],
  cv: [
    { b: "Eğitim", t: "Gazi Üniversitesi (örnek)" },
    { b: "", t: "Ebelik, 3. sınıf · 2023 – devam ediyor" },
    { b: "Sertifikalar", t: "Hasta mahremiyeti eğitimi, 2025" },
    { b: "", t: "Temel yaşam desteği eğitimi, 2026" },
    { b: "Deneyim", t: "Gönüllü sağlık taraması asistanı, 2024" },
  ],
};

/** Hero gösterimi: solda ilanın soruları, sağda CV; eşleşen satırlar sırayla işaretlenir */
export function CevapKagidi() {
  const reduce = useReducedMotion();
  const [adim, setAdim] = useState(0); // kaç şart okundu (0–3), 4 = özet
  const [oynat, setOynat] = useState(true);
  const son = ORNEK.sartlar.length + 1;
  const goster = adim;

  useEffect(() => {
    // Hareketi azalt: gösterim son hâlinde durur
    if (reduce) {
      const t = setTimeout(() => setAdim(son), 0);
      return () => clearTimeout(t);
    }
    if (!oynat) return;
    const t = setTimeout(() => setAdim((a) => (a >= son ? 0 : a + 1)), adim === 0 ? 700 : adim >= son ? 4200 : 1150);
    return () => clearTimeout(t);
  }, [adim, oynat, reduce, son]);

  const isaretli = new Set(ORNEK.sartlar.slice(0, goster).map((x) => x.kanit).filter((k) => k >= 0));
  const karsilanan = ORNEK.sartlar.slice(0, goster).filter((x) => x.kanit >= 0).length;

  return (
    <figure className="relative overflow-hidden rounded-[12px] border border-kursun-cizgi bg-yuzey shadow-[0_30px_60px_-40px_rgba(30,29,36,.55)]" aria-label="Örnek: bir ilanın şartlarının CV satırlarıyla eşleştirilmesi">
      <div className="flex items-center gap-3 border-b border-cizgi px-4 py-3">
        <Avatar name={ORNEK.kurum} size={34} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[15px] font-bold leading-tight">{ORNEK.ilan}</p>
          <p className="truncate text-xs text-soluk">{ORNEK.kurum} · {ORNEK.yer}</p>
        </div>
        {(
          <button
            type="button"
            onClick={() => setOynat(!oynat)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-kursun-cizgi text-murekkep transition-colors hover:border-murekkep"
            aria-label={oynat ? "Gösterimi durdur" : "Gösterimi oynat"}
          >
            {oynat ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-[1.05fr_1fr]">
        <div className="border-b border-form-cizgi p-4 md:border-b-0 md:border-r">
          <p className="text-xs font-semibold text-form-murekkep">İlanın zorunlu şartları</p>
          <ol className="mt-3 grid gap-2.5">
            {ORNEK.sartlar.map((x, i) => {
              const okundu = i < goster;
              const var_ = okundu && x.kanit >= 0;
              return (
                <li key={x.s} className={`flex items-start gap-3 rounded-md px-2 py-2 transition-colors duration-300 ${okundu && !var_ ? "bg-eksik-acik" : i === goster && goster < 3 ? "bg-kagit" : ""}`}>
                  <span className="w-3 pt-0.5 text-right text-xs font-semibold tabular-nums text-form-murekkep">{i + 1}</span>
                  <Isaret dolu={var_} size={18} className="mt-0.5" />
                  <span className="min-w-0 text-[13.5px] leading-snug">
                    <span className="font-medium">{x.s}</span>
                    <span className={`block text-xs transition-opacity duration-300 ${okundu ? "opacity-100" : "opacity-0"} ${var_ ? "text-soluk" : "font-semibold text-eksik"}`}>
                      {okundu ? (var_ ? "CV’nde kanıtı var" : "Bilgi eksik: CV’nde bu yok") : " "}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="bg-kagit/60 p-4">
          <p className="text-xs font-semibold text-form-murekkep">{ORNEK.aday} · CV sürüm 2</p>
          <div className="mt-3 rounded-md border border-cizgi bg-yuzey p-3.5 text-[13px] leading-relaxed">
            {ORNEK.cv.map((c, i) => (
              <div key={c.t} className={c.b && i > 0 ? "mt-2.5" : ""}>
                {c.b && <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-form-murekkep">{c.b}</p>}
                <p className={isaretli.has(i) ? "isaret-anim" : ""}>{c.t}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-cizgi px-4 py-3 text-sm" aria-live="polite">
        <span className="font-semibold tabular-nums">{karsilanan}/{ORNEK.sartlar.length} şart CV’nde</span>
        <span className="text-soluk">
          {goster >= son ? "Eksik bilgiyi CV’ne ekleyebilirsin; sana sormadan hiçbir şey eklenmez." : "Şartlar CV’nle karşılaştırılıyor…"}
        </span>
      </figcaption>
    </figure>
  );
}

const ASAMALAR = ["Kaydedildi", "Hazırlanıyor", "Başvuruldu", "Mülakat", "Sonuçlandı"];

/** Takip gösterimi: her başvuru beş daireli bir cevap sırası */
export function TakipOrnegi() {
  const satirlar = [
    { ilan: "Ebelik Stajı (Doğumhane)", kurum: "Çankaya Doğum Merkezi (örnek)", cv: "Ebelik CV · sürüm 2", a: 3 },
    { ilan: "Hemşirelik ve Ebelik Gönüllü Stajı", kurum: "Yenimahalle Aile Sağlığı Merkezi (örnek)", cv: "Ebelik CV · sürüm 1", a: 2 },
    { ilan: "Doğum Salonu Yaz Stajı", kurum: "Keçiören Kadın Doğum (örnek)", cv: "—", a: 0 },
  ];
  return (
    <div className="overflow-hidden rounded-[12px] border border-kursun-cizgi bg-yuzey">
      <div className="hidden grid-cols-[1.3fr_1fr_auto] gap-4 border-b border-form-cizgi bg-form-acik/60 px-4 py-2 text-xs font-semibold text-form-murekkep sm:grid">
        <span>İlan</span><span>Gönderilen CV</span><span className="w-[150px]">Aşama</span>
      </div>
      <ul className="divide-y divide-cizgi">
        {satirlar.map((r) => (
          <li key={r.ilan} className="grid gap-3 px-4 py-3.5 sm:grid-cols-[1.3fr_1fr_auto] sm:items-center sm:gap-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{r.ilan}</p>
              <p className="truncate text-xs text-soluk">{r.kurum}</p>
            </div>
            <p className="text-sm text-soluk">{r.cv}</p>
            <div className="w-[150px]">
              <span className="flex items-center gap-1.5" aria-label={`Aşama: ${ASAMALAR[r.a]}`}>
                {ASAMALAR.map((s, i) => (
                  <span key={s} className="relative grid h-[22px] w-[22px] place-items-center">
                    <Isaret dolu={i <= r.a} size={22} delay={0.06 * i} />
                    <span aria-hidden className={`absolute text-[10px] font-bold ${i <= r.a ? "text-white" : "text-form-murekkep"}`}>{String.fromCharCode(65 + i)}</span>
                  </span>
                ))}
              </span>
              <p className="mt-1 text-xs font-semibold">{ASAMALAR[r.a]}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** İşveren gösterimi: gelen başvuru, şart kontrolü ve gönderilen CV sürümü */
export function IsverenOrnegi() {
  return (
    <div className="overflow-hidden rounded-[12px] border border-white/15 bg-yuzey text-murekkep">
      <div className="flex items-center gap-3 border-b border-cizgi px-4 py-3">
        <Avatar name={ORNEK.aday} size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{ORNEK.aday}</p>
          <p className="truncate text-xs text-soluk">Gazi Üniversitesi (örnek) · Ebelik</p>
        </div>
        <span className="rounded-[5px] border border-isaret-cizgi bg-isaret-acik px-1.5 py-0.5 text-xs font-semibold text-form-murekkep">Yeni</span>
      </div>
      <div className="grid gap-2 px-4 py-3.5">
        {ORNEK.sartlar.map((x, i) => (
          <p key={x.s} className="flex items-start gap-2.5 text-[13px]">
            <Isaret dolu={x.kanit >= 0} size={15} className="mt-0.5" delay={0.1 * i} />
            <span className={x.kanit >= 0 ? "" : "text-eksik"}>{x.s}</span>
          </p>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cizgi bg-kagit/70 px-4 py-2.5 text-xs">
        <span>Gönderilen CV: <strong className="font-semibold">Ebelik CV · sürüm 2</strong></span>
        <span className="text-soluk">Diğer sürümler sana görünmez</span>
      </div>
    </div>
  );
}
