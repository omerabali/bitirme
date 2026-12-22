"use client";
// "Mesleğini seç": ilandaki şart ile CV'deki satır arasındaki bağı gösteren canlı örnek.
import { motion, useInView } from "motion/react";
import { Check } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Avatar } from "@/components/kit";
import styles from "./acilis.module.css";
import { karsilanan, MESLEKLER } from "./veri";

const SURE = 5600;
type Bag = { d: string; k: number };

export function Eslesme() {
  const bolum = useRef<HTMLElement>(null);
  const alan = useRef<HTMLDivElement>(null);
  const serit = useRef<HTMLDivElement>(null);
  const [secili, setSecili] = useState(3);
  const [akiyor, setAkiyor] = useState(true);
  const [baglar, setBaglar] = useState<Bag[]>([]);
  const gorunur = useInView(bolum, { amount: 0.45 });
  const m = MESLEKLER[secili];

  useEffect(() => {
    if (!akiyor || !gorunur || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (!document.hidden) setSecili((x) => (x + 1) % MESLEKLER.length);
    }, SURE);
    return () => clearInterval(t);
  }, [akiyor, gorunur]);

  // Bağ çizgileri: CV satırının sağından şartın soluna (yalnızca iki sütun yan yanayken)
  const olc = useCallback(() => {
    const a = alan.current;
    if (!a) return;
    const r = a.getBoundingClientRect();
    if (r.width < 760) return setBaglar([]);
    const yeni: Bag[] = [];
    m.sartlar.forEach((s, k) => {
      if (s.satir === null) return;
      const c = a.querySelector<HTMLElement>(`[data-satir="${s.satir}"]`)?.getBoundingClientRect();
      const q = a.querySelector<HTMLElement>(`[data-sart="${k}"]`)?.getBoundingClientRect();
      if (!c || !q) return;
      const x0 = c.right - r.left - 2;
      const y0 = c.top - r.top + c.height / 2;
      const x1 = q.left - r.left + 2;
      const y1 = q.top - r.top + q.height / 2;
      const o = (x1 - x0) * 0.5;
      yeni.push({ k, d: `M${x0} ${y0} C${x0 + o} ${y0} ${x1 - o} ${y1} ${x1} ${y1}` });
    });
    setBaglar(yeni);
  }, [m]);
  useLayoutEffect(() => {
    olc();
    const ro = new ResizeObserver(olc);
    if (alan.current) ro.observe(alan.current);
    return () => ro.disconnect();
  }, [olc]);

  // Seçilen sekme telefonda görünür kalsın (sayfayı kaydırmadan)
  useEffect(() => {
    const s = serit.current;
    const t = s?.children[secili] as HTMLElement | undefined;
    if (s && t && s.scrollWidth > s.clientWidth) s.scrollTo({ left: t.offsetLeft - (s.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  }, [secili]);

  const sec = (i: number) => {
    setSecili(i);
    setAkiyor(false);
  };
  const tus = (e: KeyboardEvent) => {
    const y = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!y) return;
    e.preventDefault();
    const i = (secili + y + MESLEKLER.length) % MESLEKLER.length;
    sec(i);
    (serit.current?.children[i] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  return (
    <section ref={bolum} id="eslesme" aria-labelledby="eslesme-baslik" className="relative z-[2] rounded-t-[40px] bg-yuzey pb-24 pt-20 shadow-[0_-30px_60px_-50px_rgba(19,35,46,.45)] sm:pb-28 sm:pt-24">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="eslesme-baslik" className="font-display text-[34px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[46px]">
            Mesleğini seç, eşleşmeyi gör.
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-soluk">Şart ilandan gelir, kanıt CV’nden. Karşılığı olmayan şartı uydurmayız, sana sorarız.</p>
        </div>

        <div ref={serit} role="tablist" aria-label="Meslekler" onKeyDown={tus} className={`${styles.meslekler} relative -mx-5 mt-10 flex gap-1 overflow-x-auto px-5 pb-2 pt-3 lg:justify-center`}>
          {MESLEKLER.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              id={`meslek-${x.id}`}
              aria-selected={i === secili}
              aria-controls="eslesme-ornek"
              tabIndex={i === secili ? 0 : -1}
              onClick={() => sec(i)}
              className={styles.meslek}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.gorsel.src} width={x.gorsel.width} height={x.gorsel.height} alt="" loading="lazy" />
              <span>{x.ad}</span>
            </button>
          ))}
        </div>

        <div ref={alan} id="eslesme-ornek" role="tabpanel" aria-labelledby={`meslek-${m.id}`} className="relative mx-auto mt-8 max-w-5xl rounded-[28px] bg-kagit p-4 sm:p-8 md:p-10">
          <svg className="pointer-events-none absolute inset-0 z-[1] h-full w-full" aria-hidden>
            {baglar.map((b, i) => {
              const delay = 0.45 + i * 0.35;
              // Çizgi ucu yuvarlak: sıfır boydayken nokta gibi görünmesin diye saydam başlar
              const cizim = {
                initial: { pathLength: 0, opacity: 0 },
                animate: { pathLength: 1, opacity: 1 },
                transition: { pathLength: { duration: 0.6, ease: [0.5, 0, 0.2, 1] as const, delay }, opacity: { duration: 0.05, delay } },
              };
              return (
                <g key={`${m.id}-${b.k}`} className={styles.bag}>
                  <motion.path {...cizim} d={b.d} stroke="#e2b53c" strokeWidth={10} transform="translate(0 2.5)" />
                  <motion.path {...cizim} d={b.d} stroke="#ffdf6f" strokeWidth={10} />
                </g>
              );
            })}
          </svg>
          <div className="relative grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-[104px]">
            {/* CV */}
            <div className="rounded-2xl bg-yuzey p-5 shadow-[0_26px_50px_-36px_rgba(19,35,46,.6)] sm:p-6">
              <p className="text-[12.5px] font-semibold text-soluk">CV’n</p>
              <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
                  <p className="mt-2 font-display text-[21px] font-bold leading-tight">{m.aday}</p>
                  <p className="text-[13.5px] text-soluk">{m.bolum}</p>
                  <ul className="mt-4 space-y-2 text-[14.5px] leading-snug">
                    {m.cv.map((t, i) => {
                      const sira = m.sartlar.filter((s) => s.satir !== null).findIndex((s) => s.satir === i);
                      return (
                        <li key={t} data-satir={i} className="rounded-lg border border-cizgi px-3 py-2.5">
                          {sira >= 0 ? (
                            <span className="fosfor-anim" style={{ animationDelay: `${150 + sira * 350}ms` }}>
                              {t}
                            </span>
                          ) : (
                            <span className="text-soluk">{t}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
              </motion.div>
            </div>
            {/* İlan */}
            <div className="rounded-2xl bg-yuzey p-5 shadow-[0_26px_50px_-36px_rgba(19,35,46,.6)] sm:p-6">
              <p className="text-[12.5px] font-semibold text-soluk">İlan</p>
              <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
                  <div className="mt-2 flex items-center gap-3">
                    <Avatar name={m.kurum} size={40} />
                    <div className="min-w-0">
                      <p className="font-display text-[21px] font-bold leading-tight">{m.ilan}</p>
                      <p className="truncate text-[13.5px] text-soluk">
                        {m.kurum} · {m.yer}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-2 text-[14.5px] leading-snug">
                    {m.sartlar.map((s, k) => {
                      const sira = m.sartlar.slice(0, k + 1).filter((q) => q.satir !== null).length - 1;
                      const var_ = s.satir !== null;
                      return (
                        <li key={s.metin} data-sart={k} className="flex items-start gap-3 rounded-lg border border-cizgi px-3 py-2.5">
                          <motion.span
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 420, damping: 18, delay: var_ ? 0.95 + sira * 0.35 : 1.75 }}
                            className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-[12px] font-bold ${var_ ? "bg-uyum text-white" : "bg-eksik-acik text-eksik"}`}
                            aria-hidden
                          >
                            {var_ ? <Check size={12} strokeWidth={3} /> : "?"}
                          </motion.span>
                          <span>
                            {s.metin}
                            <span className={`block text-[12.5px] ${var_ ? "text-uyum" : "text-eksik"}`}>{var_ ? "CV’nde var" : "CV’nde yok, sana sorarız"}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-4 text-[14px]">
                    <span className="fosfor font-semibold">
                      {karsilanan(m)}/{m.sartlar.length} şart
                    </span>{" "}
                    <span className="text-soluk">CV’nde karşılanıyor.</span>
                  </p>
              </motion.div>
            </div>
          </div>
        </div>
        <p className="mt-5 text-center text-[13.5px] text-soluk">Mesleğin burada yoksa kendin yazarsın. Şartlar ilandan geldiği için her meslekte aynı şekilde çalışır.</p>
      </div>
    </section>
  );
}
