"use client";

import { motion, useReducedMotion } from "motion/react";
import { Badge, Mono } from "@/components/ui";

const lines = [
  { text: "Hasta kabul ve kayıt işlemlerine destek oldum", hit: true },
  { text: "Gebe izleminde vital bulguları ölçüp kaydettim", hit: true },
  { text: "Bebek izlemi ve aşı kayıtlarında görev aldım", hit: false },
  { text: "Temel Yaşam Desteği Eğitimi, 2025", hit: true },
];

const checks = [
  { ok: true, text: "Hasta kabul ve kayıt işlerine destek" },
  { ok: true, text: "Temel yaşam desteği eğitimi" },
  { ok: false, text: "Hafta içi en az 3 gün: CV’nde bilgi yok" },
];

export function HeroMatch() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-label="Örnek: CV satırları ilan şartlarıyla eşleşiyor">
      <div className="rounded-xl border border-cizgi bg-yuzey p-6 pb-10 shadow-[0_1px_0_#d9e0e6,0_18px_40px_-24px_rgba(19,35,46,.35)]">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-lg font-bold">Elif Kaya (örnek)</p>
          <Mono>Ana CV · sürüm 1</Mono>
        </div>
        <p className="text-sm text-soluk">Ebelik 4. sınıf · Ankara</p>
        <hr className="my-4 border-cizgi" />
        <Mono>Deneyim ve sertifikalar</Mono>
        <ul className="mt-2 space-y-2.5 text-[15px] leading-snug">
          {lines.map((l, i) => (
            <li key={l.text} className="flex gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-soluk/50" />
              <span className={l.hit ? "fosfor-anim" : ""} style={l.hit ? { animationDelay: `${500 + i * 350}ms` } : undefined}>
                {l.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <motion.div
        className="relative -mt-6 ml-4 rounded-xl border-2 border-murekkep bg-yuzey p-5 sm:ml-14"
        initial={reduce ? false : { opacity: 0, x: 36 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="petrol">Staj</Badge>
          <Badge>Ankara</Badge>
          <Mono className="ml-auto">Çankaya Doğum Merkezi (örnek)</Mono>
        </div>
        <p className="mt-2 font-display text-lg font-bold leading-tight">Ebelik Stajı (Doğumhane)</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {checks.map((c, i) => (
            <motion.li
              key={c.text}
              className="flex gap-2"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.55 + i * 0.28, duration: 0.3 }}
            >
              <span className={`font-bold ${c.ok ? "text-uyum" : "text-eksik"}`}>{c.ok ? "✓" : "?"}</span>
              {c.text}
            </motion.li>
          ))}
        </ul>
        <motion.p
          className="mt-3 rounded-lg bg-kagit px-3 py-2 text-sm leading-snug"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 1.45, duration: 0.35 }}
        >
          Ankara ve staj uyuyor. Hasta kayıt satırın ilandaki görevle örtüşüyor.
        </motion.p>
      </motion.div>
    </div>
  );
}
