"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./belge.module.css";

const Sahne = dynamic(() => import("./Sahne"), { ssr: false });

function Ufuk() {
  return (
    <div className={styles.ufuk}>
      <div className={styles.gunes} />
      <svg className={styles.gok} viewBox="0 0 1000 540">
        {Array.from({length:80}, (_,i) =>
          <circle key={i} cx={(i*313)%1000} cy={(i*i*37)%530} r={i%3*.45+.3} opacity={.24+i%5*.12} />
        )}
        <path d="M-80 470 Q340 508 1080 40" />
        <path d="M-80 470 Q340 508 1080 40" pathLength="1" />
      </svg>
      <svg className={styles.dag} viewBox="0 0 1440 540" preserveAspectRatio="none">
        {Array.from({ length: 8 }, (_, i) => {
          const y = 100 + i * 47;
          const d = Array.from({ length: 181 }, (_, j) => {
            const x = j * 8;
            const v = y + 64 * Math.sin(j * .045 + i * 1.43) + 24 * Math.cos(j * .093 + i) +
              9 * Math.sin(j * .27 + i * 9) + 2 * Math.sin(j * 3 + i) - .0003 * (x - 720) ** 2;
            return (j ? "L" : "M") + x + " " + Math.round(v);
          }).join(" ");
          return <path key={i} d={d + " V800 H0 Z"} style={{ "--c": (i * 12 + 15) + "%", "--i": i } as CSSProperties} />;
        })}
      </svg>
    </div>
  );
}

export function HeroBelge() {
  const alan = useRef<HTMLDivElement>(null);
  const [yukle, setYukle] = useState(false);
  const [hareket, setHareket] = useState(false);
  const [dur, setDur] = useState(false);

  useEffect(() => {
    const uygun = matchMedia("(prefers-reduced-motion: no-preference)");
    let destek: boolean | undefined;
    function guncelle() {
      const etkin = uygun.matches && !document.hidden;
      if (etkin && destek === undefined && matchMedia("(min-width: 480px)").matches) {
        const gl = document.createElement("canvas").getContext("webgl2");
        destek = !!gl;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        if (destek) setYukle(true);
      }
      setHareket(etkin);
    }
    guncelle();
    uygun.addEventListener("change", guncelle);
    window.addEventListener("resize", guncelle);
    document.addEventListener("visibilitychange", guncelle);
    return () => {
      uygun.removeEventListener("change", guncelle);
      window.removeEventListener("resize", guncelle);
      document.removeEventListener("visibilitychange", guncelle);
    };
  }, []);

  const oynat = hareket && !dur;
  return (
    <section className={styles.giris}>
      <div ref={alan} aria-hidden="true" className={styles.film} data-scene={oynat ? "active" : "static"}>
        <Ufuk />
        <svg className={styles.ucak} viewBox="0 0 560 350">
          <path fill="var(--color-yuzey)" d="M5 95 550 10 150 190Z" />
          <path fill="var(--color-petrol)" d="M150 190 550 10 180 319Z" />
          <path fill="var(--color-petrol-cizgi)" d="M180 319 550 10 220 214Z" />
          <path fill="var(--color-kagit)" d="M220 214 550 10 400 330Z" />
        </svg>
        {yukle && <Sahne alan={alan} oynat={oynat} />}
      </div>
      <div className={styles.metin}>
        <p className={styles.etiket}>Staj ve ilk iş arayanlara</p>
        <h1>Tek CV.<br />Her ilana<br /><em>özel.</em></h1>
        <p className={styles.aciklama}>İlanın şartlarını CV’nle karşılaştır. Eksik bilgileri tamamla, başvurunu sana özel bir CV ile gönder.</p>
        <Link href="/kayit" className={styles.basla}>Ücretsiz başla <ArrowUpRight size={21} /></Link>
      </div>
      <div className={styles.kontrol}>
        <a href="#demo"><ArrowDown size={18} /> Nasıl çalışır?</a>
        {hareket && <button type="button" onClick={() => setDur(!dur)} aria-label={dur ? "Animasyonu oynat" : "Animasyonu durdur"}>
          {dur ? <Play size={16} /> : <Pause size={16} />}
        </button>}
      </div>
    </section>
  );
}
