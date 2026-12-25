"use client";
// Sabah kapı önünde açılan üç kart: eşleşme, eksik şart, ilana özel sürüm.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE } from "@/components/motion";
import s from "./acilis.module.css";
import { Portre } from "./Portre";
import { ilanSirasi, kacSart, tutan, type Kisi } from "./veri";

/** Bir şart ve CV'deki karşılığı; karşılık yoksa açıkça "CV'de yok" */
export function SartSatiri({ sart, satir }: { sart: string; satir: string }) {
  return (
    <li className={`${s.sart} ${satir ? s.var : ""}`}>
      <b>{sart}</b>
      <span>{satir ? <span className={s.boya}>{satir}</span> : "CV’de yok"}</span>
    </li>
  );
}

/** Kartın başı: kimden söz ettiğimiz hep yüzüyle durur */
const Bas = ({ kisi, baslik, alt }: { kisi: Kisi; baslik: string; alt: string }) => (
  <div className={s.kartBasi}>
    <Portre no={kisi.portre} />
    <div>
      <h3>{baslik}</h3>
      <p>{alt}</p>
    </div>
  </div>
);

export function EslesmeKarti({ kisi }: { kisi: Kisi }) {
  return (
    <div className={s.kart}>
      <Bas kisi={kisi} baslik={kisi.ilan} alt={kisi.yer} />
      <ul>
        {kisi.sart.map(([m, n]) => (
          <SartSatiri key={m} sart={m} satir={n === null ? "" : kisi.cv[n]} />
        ))}
      </ul>
      <p className={s.sonuc}>
        {kacSart(tutan(kisi))}
        {tutan(kisi) === 3 ? " de tamam" : " tamam"}
      </p>
    </div>
  );
}

export function EksikKarti({ kisi }: { kisi: Kisi }) {
  const [cevap, setCevap] = useState<"" | "var" | "yok">("");
  const kutu = useRef<HTMLDivElement>(null);
  const eksik = kisi.sart.find(([, n]) => n === null);
  const sec = (c: typeof cevap) => {
    setCevap(c);
    requestAnimationFrame(() => kutu.current?.querySelector("button")?.focus({ preventScroll: true }));
  };
  if (!eksik) return null;
  return (
    <div className={s.kart} ref={kutu}>
      <Bas kisi={kisi} baslik={kisi.aday} alt={kisi.ilan} />
      <ul>
        <SartSatiri key={cevap} sart={eksik[0]} satir={cevap === "var" ? kisi.ekle : ""} />
      </ul>
      {cevap ? (
        <p className={s.sonuc} role="status">
          {cevap === "var" ? "Satırı aday ekledi, şart tamam." : "Eksik görünür. İşveren de aynısını görür."}
          <button type="button" className={s.geri} onClick={() => sec("")}>
            Geri al
          </button>
        </p>
      ) : (
        <div className={s.ikili}>
          <button type="button" className={s.evet} onClick={() => sec("var")}>
            Bende var, ekle
          </button>
          <button type="button" onClick={() => sec("yok")}>
            Bende yok
          </button>
        </div>
      )}
    </div>
  );
}

/** Kart açılınca ana CV bir kez ilana göre sıralanır; sonrası kullanıcının */
export function SurumKarti({ kisi, acik }: { kisi: Kisi; acik: boolean }) {
  const [elle, setElle] = useState<boolean | null>(null);
  const [gecti, setGecti] = useState(false);
  useEffect(() => {
    if (!acik) return;
    const z = setTimeout(() => setGecti(true), 1500);
    return () => clearTimeout(z);
  }, [acik]);
  const ozel = elle ?? gecti;
  const sira = ozel ? ilanSirasi(kisi) : [3, 0, 2, 1];
  const uyan = new Set(kisi.sart.map(([, n]) => n));
  return (
    <div className={s.kart}>
      <Bas kisi={kisi} baslik={kisi.aday} alt={kisi.ilan} />
      <div className={s.sekme} role="group" aria-label="CV sürümü">
        <button type="button" aria-pressed={!ozel} onClick={() => setElle(false)}>
          Ana CV
        </button>
        <button type="button" aria-pressed={ozel} onClick={() => setElle(true)}>
          Bu ilan için
        </button>
      </div>
      <ul className={s.satirlar} data-ozel={ozel || undefined}>
        {sira.map((n) => (
          <motion.li key={n} layout transition={{ duration: 0.6, ease: EASE }}>
            <span className={uyan.has(n) ? s.boya : undefined}>{kisi.cv[n]}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
