"use client";
// Hikâyeden sonrası. Sarı yol sahneden çıkıp sayfada sürer: önce işverenin kapısına, sonra soruların arasından altbilgiye iner.
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EASE } from "@/components/motion";
import { FAQ } from "@/mocks/genel";
import s from "./acilis.module.css";
import { SartSatiri } from "./Kartlar";
import { Portre } from "./Portre";
import { BASVURULAR } from "./veri";

function Isveren({ kapi }: { kapi: React.RefObject<HTMLDivElement | null> }) {
  const [n, setN] = useState(0);
  return (
    <section id="isveren" className={s.isveren}>
      <div className={s.soz}>
        <h2>Kapının öbür tarafında mısın?</h2>
        <p>İlanını şartlarıyla yaz. Gelen her başvuruda hangi şartı hangi satırın karşıladığını yan yana gör. İlan yayımlamak ücretsiz.</p>
        <Link className={`${s.dug} ${s.koyu}`} href="/kayit?rol=isveren">
          İlan ver
        </Link>
      </div>
      <div className={s.kapi} ref={kapi}>
        <h3>{BASVURULAR.ilan}</h3>
        <p>3 başvuru</p>
        <div className={s.adaylar} role="group" aria-label="Başvuranlar">
          {BASVURULAR.aday.map((a, i) => (
            <button key={a.ad} type="button" aria-pressed={i === n} onClick={() => setN(i)}>
              <Portre no={a.portre} />
              {a.ad}
              <small>{a.bolum}</small>
            </button>
          ))}
        </div>
        <ul aria-live="polite">
          {BASVURULAR.sart.map((m, i) => (
            <SartSatiri key={`${n}-${m}`} sart={m} satir={BASVURULAR.aday[n].satir[i]} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Sorular({ liste }: { liste: React.RefObject<HTMLDivElement | null> }) {
  const [acik, setAcik] = useState(0);
  return (
    <section id="sss" className={s.sss}>
      <h2>Sık sorulan sorular</h2>
      <div ref={liste}>
        {FAQ.map((f, i) => (
          <div key={f.q}>
            <button type="button" id={`soru-${i}`} aria-controls={`cevap-${i}`} aria-expanded={acik === i} onClick={() => setAcik(acik === i ? -1 : i)}>
              {f.q}
              <Plus size={20} aria-hidden />
            </button>
            <AnimatePresence initial={false}>
              {acik === i && (
                <motion.div id={`cevap-${i}`} role="region" aria-labelledby={`soru-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                  <p>{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

/** `cikis`: yolun sahnenin altından çıktığı x, eni ve eğimi */
export function Devami({ cikis }: { cikis: { x: number; en: number; egim: number } | null }) {
  const kap = useRef<HTMLDivElement>(null);
  const kapi = useRef<HTMLDivElement>(null);
  const liste = useRef<HTMLDivElement>(null);
  const [d, setD] = useState("");
  useEffect(() => {
    const k = kap.current;
    if (!k || !cikis) return;
    const ciz = () => {
      const o = k.getBoundingClientRect();
      const a = kapi.current!.getBoundingClientRect();
      const b = liste.current!.getBoundingClientRect();
      const { x, egim } = cikis;
      const kx = a.left - o.left + a.width * 0.62;
      const ky = a.top - o.top;
      // telefonda yazının altından geçmez, yandan çıkar
      if (innerWidth <= 760) return setD(`M${x - egim * 80} -80 L${x} 0 C${x + egim * 24} 24 ${o.width - 40} 64 ${o.width + cikis.en} 76`);
      // önce geldiği yönde devam eder, sonra kapıya döner
      let yol = `M${x - egim * 80} -80 L${x} 0 C${x + egim * ky * 0.5} ${ky * 0.5} ${kx} ${ky * 0.42} ${kx} ${ky + 30}`;
      if (b.left - o.left > 120) {
        const alt = a.bottom - o.top;
        const gx = b.left - o.left - Math.min(95, (b.left - o.left) * 0.13);
        const orta = (alt + (b.top - o.top)) / 2;
        const R = Math.min(64, (orta - alt) * 0.8);
        const yon = Math.sign(gx - kx);
        yol += ` L${kx} ${orta - R} Q${kx} ${orta} ${kx + yon * R} ${orta} L${gx - yon * R} ${orta} Q${gx} ${orta} ${gx} ${orta + R} L${gx} ${o.height + 4}`;
      }
      setD(yol);
    };
    const r = new ResizeObserver(ciz);
    r.observe(k);
    return () => r.disconnect();
  }, [cikis]);
  return (
    <div ref={kap} className={s.devam}>
      <svg className={s.yol} aria-hidden>
        {/* `en` yatay ölçülür; yol eğik çıktığı için çizgi kalınlığı biraz daha azdır */}
        {cikis && <path d={d} strokeWidth={cikis.en / Math.hypot(1, cikis.egim)} />}
      </svg>
      <Isveren kapi={kapi} />
      <Sorular liste={liste} />
    </div>
  );
}
