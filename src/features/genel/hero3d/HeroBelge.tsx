"use client";

import dynamic from "next/dynamic";
import { Check, CircleHelp, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./belge.module.css";

const Sahne = dynamic(() => import("./Sahne"), { ssr: false });

export function HeroBelge() {
  const alan = useRef<HTMLDivElement>(null);
  const [yukle, setYukle] = useState(false);
  const [oynat, setOynat] = useState(false);

  useEffect(() => {
    const hedef = alan.current!;
    const uygun = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let gorunur = false;
    let destek: boolean | undefined;
    function guncelle() {
      const etkin = uygun.matches && gorunur && !document.hidden;
      if (etkin && destek === undefined) {
        const gl = document.createElement("canvas").getContext("webgl2");
        destek = !!gl;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        if (destek) setYukle(true);
      }
      setOynat(etkin && !!destek);
    }
    const observer = new IntersectionObserver(([entry]) => {
      gorunur = entry.isIntersecting;
      guncelle();
    });
    observer.observe(hedef);
    uygun.addEventListener("change", guncelle);
    document.addEventListener("visibilitychange", guncelle);
    return () => {
      observer.disconnect();
      uygun.removeEventListener("change", guncelle);
      document.removeEventListener("visibilitychange", guncelle);
    };
  }, []);

  return (
    <div ref={alan} aria-hidden="true" className={styles.alan} data-scene={oynat ? "active" : "static"}>
      <div className={styles.sahne}>
        <div className={styles.zemin} />
        {yukle && <Sahne alan={alan} oynat={oynat} />}
        <div className={styles.sayfa}>
          <div className={styles.baslik}>
            <UserRound className={styles.avatar} />
            <div>
              <strong className="font-display">Özgeçmiş</strong>
              <p className="font-mono text-soluk">(örnek)</p>
            </div>
          </div>
          <p className={styles.etiket}>Eğitim</p>
          <div className={styles.satirlar} />
          <p className={styles.etiket}>Beceriler</p>
          <strong className={styles.vurgu}>İngilizce · B2</strong>
          <div className={styles.satirlar} />
          <p className={styles.etiket}>Deneyim</p>
          <div className={styles.satirlar} />
        </div>
        <svg className={styles.bag} viewBox="0 0 520 440" fill="none">
          <path d="M228 254 C325 254 281 133 351 133" pathLength="1" />
          <circle cx="228" cy="254" r="5" />
        </svg>
        <div className={styles.kart}>
          <Check />
          <div>İngilizce B2<strong>CV’de var</strong></div>
        </div>
        <div className={styles.kart + " " + styles.eksik}>
          <CircleHelp />
          <div>Staj deneyimi<strong>Bilgi eksik</strong></div>
        </div>
      </div>
    </div>
  );
}
