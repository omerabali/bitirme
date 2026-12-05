"use client";
// Açılış sayfasında ürünü gösteren mini ekranlar. Hepsi örnek veridir.
import { motion, useReducedMotion } from "motion/react";
import { Briefcase, Check, FileText, HelpCircle, LayoutDashboard, Send, Settings, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/kit";
import { EASE, ScoreRing } from "@/components/motion";
import { Logo } from "@/components/ui";

/** Tarayıcı penceresi çerçevesi */
export function BrowserFrame({ url, children, className = "" }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-cizgi bg-yuzey shadow-[0_40px_80px_-40px_rgba(19,35,46,.45)] ${className}`}>
      <div className="flex items-center gap-2 border-b border-cizgi bg-kagit/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff6159]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c941]" />
        <span className="ml-3 hidden rounded-md bg-yuzey px-3 py-0.5 font-mono text-[11px] text-soluk sm:inline">{url}</span>
      </div>
      {children}
    </div>
  );
}

function Reveal({ delay = 0, children, className = "" }: { delay?: number; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

const JOBS = [
  { t: "Frontend Geliştirici Stajyer", c: "Kuzey Yazılım (örnek)", m: "Ankara · Staj · Hibrit", ok: 2, all: 2, yeni: true },
  { t: "Veri Analizi Stajyeri", c: "Kuzey Yazılım (örnek)", m: "Uzaktan · Staj", ok: 1, all: 2 },
  { t: "Backend Geliştirici Stajyer", c: "Kuzey Yazılım (örnek)", m: "Ankara · Staj · Hibrit", ok: 1, all: 2 },
];

/** Hero: aday panosunun küçük hâli */
export function MiniPano() {
  const side = [
    [LayoutDashboard, "Panom"],
    [Briefcase, "İlanlar"],
    [FileText, "CV Stüdyosu"],
    [Send, "Başvurularım"],
    [Settings, "Ayarlar"],
  ] as const;
  return (
    <div className="grid min-h-[420px] grid-cols-1 md:grid-cols-[190px_1fr]">
      <aside className="hidden border-r border-cizgi bg-kagit/50 p-4 md:block">
        <Logo className="text-lg" />
        <nav className="mt-6 space-y-1">
          {side.map(([I, l], i) => (
            <div key={l} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] ${i === 0 ? "bg-petrol text-white" : "text-soluk"}`}>
              <I size={15} aria-hidden /> {l}
            </div>
          ))}
        </nav>
      </aside>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-xl font-bold">Merhaba Deniz</p>
            <p className="text-[13px] text-soluk">Frontend geliştirici · Ankara · Staj</p>
          </div>
          <span className="rounded-full bg-kagit px-3 py-1 text-[12px] font-semibold text-petrol">2 / 3 hak</span>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_200px]">
          <div className="space-y-2.5">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-soluk">Sana uyan ilanlar</p>
            {JOBS.map((j, i) => (
              <Reveal key={j.t} delay={0.25 + i * 0.12}>
                <div className={`flex items-center gap-3 rounded-xl border p-3 ${i === 0 ? "border-petrol/50 bg-fosfor-acik" : "border-cizgi bg-yuzey"}`}>
                  <Avatar name={j.c} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold">{j.t}</p>
                    <p className="truncate text-[12px] text-soluk">{j.m}</p>
                  </div>
                  {j.yeni && <span className="hidden rounded-md bg-fosfor px-1.5 py-0.5 text-[11px] font-bold sm:inline">Yeni</span>}
                  <span className="rounded-md bg-uyum-acik px-1.5 py-0.5 text-[11px] font-bold text-uyum">
                    ✓ {j.ok}/{j.all}
                  </span>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.7}>
              <p className="rounded-lg bg-kagit px-3 py-2 text-[12.5px] leading-snug">
                <span className="fosfor">CV’ndeki “React ile arayüz bileşenleri” maddesi</span> ilan görevlerinden biriyle örtüşüyor.
              </p>
            </Reveal>
          </div>
          <div className="hidden rounded-xl border border-cizgi p-4 text-center lg:block">
            <p className="text-[12px] font-semibold text-soluk">CV puanı</p>
            <div className="mt-2 flex justify-center">
              <ScoreRing value={64} size={104} label="genel" />
            </div>
            <ul className="mt-3 space-y-1.5 text-left text-[12px]">
              <li className="border-l-2 border-eksik pl-2">Özet hedefini söylemiyor</li>
              <li className="border-l-2 border-eksik pl-2">Proje maddelerinde sonuç yok</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Adım 1: CV analizi */
export function MiniAnaliz() {
  const rows = [
    ["Özet", 48, "eksik"],
    ["Deneyim", 70, "petrol"],
    ["Eğitim", 85, "uyum"],
    ["Beceriler", 72, "petrol"],
  ] as const;
  const bg = { eksik: "bg-eksik", petrol: "bg-petrol", uyum: "bg-uyum" };
  return (
    <div className="p-6">
      <div className="flex items-center gap-6">
        <ScoreRing value={64} size={112} label="genel puan" />
        <div className="flex-1 space-y-3">
          {rows.map(([l, v, t], i) => (
            <div key={l}>
              <div className="mb-1 flex justify-between text-[13px]">
                <span>{l}</span>
                <span className="tabular-nums text-soluk">{v}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-kagit">
                <motion.div
                  className={`h-full rounded-full ${bg[t]}`}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${v}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.15 * i }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 text-[12px]">
        <span className="rounded-md border border-uyum-cizgi bg-uyum-acik px-2 py-1 font-semibold text-uyum">ATS okunabilir</span>
        <span className="rounded-md border border-eksik-cizgi bg-eksik-acik px-2 py-1 font-semibold text-eksik">2 önemli bulgu</span>
      </div>
    </div>
  );
}

/** Adım 2: Ask AI → Fix AI */
export function MiniSoru() {
  return (
    <div className="space-y-3 p-6 text-[13.5px]">
      <Reveal className="flex gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-petrol text-white">
          <HelpCircle size={16} aria-hidden />
        </span>
        <p className="rounded-2xl rounded-tl-sm bg-kagit px-4 py-2.5">Muhasebe stajında hangi kayıt işlemlerini yaptın?</p>
      </Reveal>
      <Reveal delay={0.35} className="flex justify-end">
        <p className="max-w-[80%] rounded-2xl rounded-tr-sm bg-petrol px-4 py-2.5 text-white">Fatura ve fiş kayıtlarını programa girdim, KDV beyannamesi hazırlığına destek oldum.</p>
      </Reveal>
      <Reveal delay={0.7}>
        <div className="rounded-xl border border-cizgi p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-soluk">Önceki</p>
          <p className="text-soluk line-through decoration-eksik/60">Muhasebe işlemlerine yardımcı oldum</p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-petrol">Önerilen</p>
          <p>
            <span className="fosfor">Fatura ve fiş kayıtlarını muhasebe programına girdim</span>, KDV beyannamesi hazırlığına destek oldum
          </p>
          <div className="mt-3 flex gap-2">
            <span className="rounded-lg bg-petrol px-3 py-1.5 text-[12px] font-semibold text-white">Kabul et</span>
            <span className="rounded-lg border border-cizgi px-3 py-1.5 text-[12px] font-semibold">Atla</span>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/** Adım 3: gerekçeli ilan */
export function MiniIlan() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3">
        <Avatar name="Çankaya Eğitim Kurumları (örnek)" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold leading-tight">Okul Öncesi Öğretmenliği Stajı</p>
          <p className="text-[13px] text-soluk">Çankaya Eğitim Kurumları (örnek) · Ankara · Staj</p>
        </div>
      </div>
      <div className="mt-4 space-y-2 text-[13px]">
        {[
          ["Okul öncesi öğretmenliği öğrencisi olmak", true],
          ["Sınıf içi etkinlik deneyimi", true],
          ["Drama veya müzik etkinliği deneyimi", false],
        ].map(([t, ok], i) => (
          <Reveal key={String(t)} delay={0.15 * i} className="flex items-start gap-2">
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${ok ? "bg-uyum-acik text-uyum" : "bg-eksik-acik text-eksik"}`}>
              {ok ? <Check size={12} aria-hidden /> : "?"}
            </span>
            <span>
              {t}
              {!ok && <span className="block text-[12px] text-eksik">CV’nde bu bilgi yok, sana soracağız.</span>}
            </span>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.5}>
        <p className="mt-4 rounded-lg bg-fosfor-acik px-3 py-2 text-[12.5px]">
          <Sparkles size={13} className="mr-1 inline text-petrol" aria-hidden />
          Ankara ve staj tercihlerine uyuyor. Pozisyon hedeflediğin “Öğretmen” ile örtüşüyor.
        </p>
      </Reveal>
    </div>
  );
}

/** Adım 4: takip panosu */
export function MiniTakip() {
  const cols = [
    ["Kaydedildi", [["Sosyal Medya Tasarım Stajı", "ProofCV"]]],
    ["Başvuruldu", [["Junior Grafik Tasarımcı", "Portfolyo CV · sürüm 2"], ["İçerik Editörü", "Ana CV · sürüm 1"]]],
    ["Mülakat", [["UI Tasarım Stajı", "Ana CV · sürüm 1"]]],
  ] as const;
  return (
    <div className="grid grid-cols-3 gap-3 p-5 text-[12px]">
      {cols.map(([h, items], ci) => (
        <div key={h} className="rounded-xl bg-kagit p-2.5">
          <p className="mb-2 flex items-center justify-between font-semibold text-soluk">
            {h} <span className="rounded-full bg-yuzey px-1.5">{items.length}</span>
          </p>
          <div className="space-y-2">
            {items.map(([t, v], i) => (
              <Reveal key={t} delay={0.1 * ci + 0.12 * i}>
                <div className="rounded-lg border border-cizgi bg-yuzey p-2.5">
                  <p className="font-semibold leading-tight">{t}</p>
                  <p className="mt-1 text-[11px] text-soluk">{v}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** İşveren bölümü: başvuru listesi */
export function MiniIsveren() {
  const rows = [
    ["Deniz Yılmaz (örnek)", "Bilgisayar Müh. · 4. sınıf", "2/2", "Frontend CV · sürüm 2"],
    ["Ece Aksoy (örnek)", "Yazılım Müh. · 3. sınıf", "2/2", "Ana CV · sürüm 3"],
    ["Can Öztürk (örnek)", "Bilgisayar Prog. · 2. sınıf", "1/2", "Ana CV · sürüm 1"],
  ];
  return (
    <div className="p-5">
      <div className="flex items-center justify-between">
        <p className="font-display text-base font-bold">Frontend Geliştirici Stajyer · Başvurular</p>
        <span className="rounded-md bg-uyum-acik px-2 py-0.5 text-[11px] font-bold text-uyum">Yayında</span>
      </div>
      <div className="mt-3 space-y-2">
        {rows.map(([n, d, s, v], i) => (
          <Reveal key={n} delay={0.12 * i}>
            <div className="flex items-center gap-3 rounded-xl border border-cizgi p-3 text-[12.5px]">
              <Avatar name={n} size={34} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{n}</p>
                <p className="truncate text-soluk">{d} · {v}</p>
              </div>
              <span className="rounded-md bg-uyum-acik px-1.5 py-0.5 text-[11px] font-bold text-uyum">✓ {s}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
