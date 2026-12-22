"use client";
// "Nasıl çalışır": giriş resminden çıkan yol sayfada devam eder, kaydırdıkça boyanır; mezun yolun ucunda yürür.
import { motion } from "motion/react";
import { Check, FileText, MapPin, PenLine, Send } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Avatar } from "@/components/kit";
import { EASE } from "@/components/motion";
import { MiniAnaliz, MiniSoru, Pop, useSahne } from "../UrunEkranlari";
import styles from "./acilis.module.css";
import adim1 from "./gorsel/adim-1.webp";
import adim2 from "./gorsel/adim-2.webp";
import adim3 from "./gorsel/adim-3.webp";
import adim4 from "./gorsel/adim-4.webp";
import yuruyen from "./gorsel/yuruyen.webp";
import { RH, RW } from "./gorsel";
import { mezunDinle } from "./yurutme";

/* ---------- Mini ekranlar (3. ve 4. durak) ---------- */

const UYANLAR = [
  ["Hukuk Stajyeri", "Kızılay Hukuk Bürosu (örnek)", "2/2", "Şehir ve pozisyon tercihine uyuyor"],
  ["İcra Takip Stajyeri", "Sıhhiye Hukuk Ofisi (örnek)", "2/2", "Dilekçe yazma satırınla örtüşüyor"],
  ["Sözleşme Birimi Stajyeri", "Ostim Lojistik (örnek)", "1/2", "Excel bilgin yazmıyor, sana sorarız"],
] as const;

function MiniIlanlar() {
  const { ref, adim } = useSahne([350, 700, 1050]);
  return (
    <div ref={ref} className="p-5 text-[13px] sm:p-6">
      <div className="flex flex-wrap items-center gap-1.5">
        {["Ankara", "Staj", "Hukuk"].map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-petrol px-2.5 py-1 text-[12px] font-semibold text-white">
            <Check size={12} aria-hidden /> {t}
          </span>
        ))}
        <span className="ml-auto text-[12px] text-soluk">3 ilan uyuyor</span>
      </div>
      <div className="mt-4 min-h-[228px] space-y-2.5">
        {UYANLAR.slice(0, adim).map(([t, c, s, neden]) => (
          <motion.div key={t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="flex items-center gap-3 rounded-xl border border-cizgi p-3">
            <Avatar name={c} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{t}</p>
              <p className="truncate text-[12px] text-soluk">{neden}</p>
            </div>
            <Pop delay={0.25}>
              <span className={`rounded-md px-2 py-0.5 text-[11.5px] font-bold ${s === "2/2" ? "bg-uyum-acik text-uyum" : "bg-eksik-acik text-eksik"}`}>{s} şart</span>
            </Pop>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function MiniBasvur() {
  const { ref, adim } = useSahne([500, 1000, 1900, 2700]);
  const satir = (I: typeof FileText, h: string, p: string, tamam: boolean) => (
    <div className="flex items-center gap-3 rounded-xl border border-cizgi p-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-petrol-acik text-petrol">
        <I size={17} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{h}</p>
        <p className="truncate text-[12px] text-soluk">{p}</p>
      </div>
      <span className={`grid h-6 w-6 place-items-center rounded-full transition duration-300 ${tamam ? "scale-100 bg-uyum text-white" : "scale-75 bg-kagit text-kagit"}`}>
        <Check size={14} strokeWidth={3} aria-hidden />
      </span>
    </div>
  );
  const gitti = adim >= 3;
  return (
    <div ref={ref} className="p-5 text-[13px] sm:p-6">
      <div className="flex items-center gap-3">
        <Avatar name="Moda Grafik Atölyesi (örnek)" size={40} />
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold leading-tight">Junior Grafik Tasarımcı</p>
          <p className="flex items-center gap-1 truncate text-soluk">
            <MapPin size={13} aria-hidden /> Moda Grafik Atölyesi (örnek) · İstanbul
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {satir(FileText, "Bu ilan için CV · sürüm 2", "Portfolyo satırların öne alındı", adim >= 1)}
        {satir(PenLine, "Ön yazı", "İstersen ekle, istersen boş bırak", adim >= 2)}
      </div>
      <motion.div
        animate={gitti ? { scale: [1, 0.96, 1] } : { scale: 1 }}
        transition={{ duration: 0.35 }}
        className={`mt-4 flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold text-white transition-colors duration-300 ${gitti ? "bg-uyum" : "bg-petrol"}`}
      >
        {gitti ? <Check size={17} aria-hidden /> : <Send size={16} aria-hidden />}
        {gitti ? "Başvurun gönderildi" : "Başvuruyu gönder"}
      </motion.div>
      <p className={`mt-3 text-center text-[12px] text-soluk transition-opacity duration-500 ${adim >= 4 ? "opacity-100" : "opacity-0"}`}>Hangi sürümle başvurduğun kayıtlı kalır.</p>
    </div>
  );
}

function PuanEkrani() {
  return (
    <>
      <MiniAnaliz />
      <div className="mx-6 mb-6 -mt-1 rounded-xl bg-kagit px-4 py-3 text-[13px]">
        <p className="font-semibold">Önce bunu düzelt</p>
        <p className="mt-0.5 text-soluk">Özetin hangi işi istediğini söylemiyor.</p>
      </div>
    </>
  );
}

const DURAKLAR: { h: string; p: string; ui: ReactNode; nesne: { src: string; width: number; height: number }; aci: number }[] = [
  { h: "CV’ni yükle, puanını gör", p: "PDF’ini yükle ya da sıfırdan yaz. Puanın çıkar, önce neyi düzeltmen gerektiği yanında yazar.", ui: <PuanEkrani />, nesne: adim1, aci: -6 },
  { h: "Eksikleri birlikte tamamla", p: "Bir satır belirsizse kısa bir soru gelir. Cevabınla satır yeniden yazılır, son sözü sen söylersin.", ui: <MiniSoru />, nesne: adim2, aci: 5 },
  { h: "Sana uyan ilanları gör", p: "Şehrine, çalışma türüne ve mesleğine göre. Her ilanın yanında neden uyduğu yazar.", ui: <MiniIlanlar />, nesne: adim3, aci: -4 },
  { h: "İlana özel CV ile başvur", p: "Her ilan için ayrı sürüm hazırla. Ana CV’n değişmez, eski başvuruların bozulmaz.", ui: <MiniBasvur />, nesne: adim4, aci: 6 },
];

/* ---------- Yol ---------- */

/** Resim alttan solarken (son 201 piksel) yol, resimdeki yolla aynı yerde belirir; böylece ek yeri görünmez */
const TAS = 201;
const CIKIS = { x0: 1639, x1: 1846, kalin: 118 };
/** Şerit çizgileri resimdekilerle aynı boyda ve hizada (resim pikseli) */
const SERIT = { dolu: 41, bos: 28, kayma: 12, en: 8.5 };
/** Mezunun resimdeki yolu (resim pikseli): işaretli satırın başı → kavşak → sayfanın önünden çıkış */
const RESIM_YOLU = (n: (x: number, y: number) => string) =>
  `M${n(566, 1321)} L${n(1100, 1138)} C${n(1180, 1111)} ${n(1262, 1080)} ${n(1330, 1078)} C${n(1352, 1078)} ${n(1362, 1083)} ${n(1372, 1091)} L${n(1458, 1170)} L${n(1697, 1387)} L${n(CIKIS.x1, RH)}`;
/** Girişte durduğu yer: satırın başından uzaklığı (resim pikseli) */
const EV = 578;
const BOY = 101;
const N = 420;
const sinir = (a: number, x: number, b: number) => Math.min(b, Math.max(a, x));

function useYol(bolum: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const b = bolum.current;
    const s = b?.querySelector<SVGSVGElement>("[data-yol]");
    const mezun = b?.querySelector<HTMLElement>("[data-mezun]");
    if (!b || !s || !mezun) return;
    const sade = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const yollar = [...s.querySelectorAll<SVGPathElement>("path[data-tur]")];
    const iz = s.querySelector<SVGPathElement>("[data-iz]")!;
    const boya = yollar.filter((p) => p.dataset.boya);
    const isaretler = [...b.querySelectorAll<HTMLElement>("[data-durak]")];
    let Lyol = 0; // çizilen yolun uzunluğu
    let Liz = 0; // resimdeki parça dahil bütün yürüyüş
    let Lresim = 0; // resimdeki parça
    let Lek = 0; // çizilen yolun resimle örtüşen başı
    let ev = 0;
    let k = 1; // resim pikselinin ekrandaki karşılığı
    let olcekSon = 1;
    let nokta: { x: number; y: number }[] = [];
    let isaretY: number[] = [];
    let ustSinir = 0;
    let boyu = 0;
    let simdi = 0;
    let kare = 0;
    let yon = 1;
    let gorunur = false;
    let giris: { bas: number; sure: number } | null = null;

    /** Bölümdeki y'ye karşılık gelen yürüyüş uzunluğu. Yol bölüm içinde hep aşağı indiği için ikili arama yeter. */
    const uzunluk = (hedefY: number) => {
      let a = Math.ceil((Lresim / Liz) * N);
      let z = N;
      if (hedefY <= nokta[a].y) return (a / N) * Liz;
      while (z - a > 1) {
        const o = (a + z) >> 1;
        if (nokta[o].y < hedefY) a = o;
        else z = o;
      }
      const d = nokta[z].y - nokta[a].y;
      return ((a + (d > 0 ? sinir(0, (hedefY - nokta[a].y) / d, 1) : 0)) / N) * Liz;
    };
    const hedef = () => {
      if (sade) return ev;
      const ust = b.getBoundingClientRect().top;
      const cizgi = innerHeight * 0.6;
      // Giriş ekranında: kaydırma ilerledikçe resimdeki yolu bitirir
      const bitis = Math.max(120, ust + scrollY - cizgi);
      if (scrollY < bitis) return ev + (Lresim - ev) * (scrollY / bitis);
      return uzunluk(Math.min(cizgi - ust, boyu - 6));
    };
    const ciz = () => {
      const t = (simdi / Liz) * N;
      const i = sinir(0, Math.floor(t), N - 1);
      const f = sinir(0, t - i, 1);
      const px = nokta[i].x + (nokta[i + 1].x - nokta[i].x) * f;
      const py = nokta[i].y + (nokta[i + 1].y - nokta[i].y) * f;
      const dx = nokta[Math.min(N, i + 3)].x - nokta[i].x;
      if (Math.abs(dx) > 2) yon = dx > 0 ? 1 : -1;
      // Resimde küçük, sayfaya indikçe büyür
      const ilk = (124 * k) / BOY;
      const olcek = ilk + (olcekSon - ilk) * sinir(0, (simdi - ev) / Math.max(1, Lresim + 120 - ev), 1);
      const boyali = sade ? Lyol : sinir(Lek, simdi - Lresim + Lek, Lyol);
      for (const p of boya) p.style.strokeDashoffset = String(Lyol - boyali);
      mezun.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${(olcek * yon).toFixed(3)}, ${olcek.toFixed(3)})`;
      mezun.style.backgroundPositionX = `${(Math.floor(simdi / (24 * olcek)) % 4) * (100 / 3)}%`;
      mezun.style.opacity = gorunur ? "1" : "0";
      // Kalem yolu çizene kadar resmin altındaki parça da görünmez
      s.style.opacity = gorunur || scrollY > 40 ? "1" : "0";
      isaretler.forEach((el, q) => el.toggleAttribute("data-gecildi", sade || py >= isaretY[q] - 12));
    };
    const dongu = (an: number) => {
      const h = hedef();
      if (giris) {
        const t = sinir(0, (an - giris.bas) / giris.sure, 1);
        const son = scrollY > 40 || t >= 1;
        simdi = son ? simdi : ev * 0.06 + ev * 0.94 * (1 - Math.pow(1 - t, 1.7));
        if (son) giris = null;
      } else {
        const fark = h - simdi;
        simdi = sade || Math.abs(fark) < 0.6 ? h : simdi + fark * 0.15;
      }
      ciz();
      kare = simdi === h && !giris ? 0 : requestAnimationFrame(dongu);
    };
    const uyan = () => {
      if (!kare) kare = requestAnimationFrame(dongu);
    };
    const kur = () => {
      const r = b.getBoundingClientRect();
      const sahne = document.querySelector("[data-sahne]")?.getBoundingClientRect() ?? r;
      k = sahne.width / RW;
      const sol = sahne.left - r.left;
      const ust = sahne.top - r.top;
      const n = (x: number, y: number) => `${(sol + x * k).toFixed(1)} ${(ust + y * k).toFixed(1)}`;
      const tas = TAS * k;
      const kalin = sinir(24, CIKIS.kalin * k, 74);
      const yer = isaretler.map((el) => {
        const q = el.getBoundingClientRect();
        return { x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2 };
      });
      const genis = r.width >= 768;
      const A = r.width >= 1000 ? 118 : genis ? 84 : 12;
      const x1 = sol + CIKIS.x1 * k;
      const ilk = yer[0];
      let devam = genis
        ? ` C${x1 + tas * 1.7} ${tas * 1.7} ${ilk.x + A} ${ilk.y - 210} ${ilk.x} ${ilk.y}`
        : ` C${x1 + 26} 26 ${x1 + 34} 74 ${x1 - 40} 92 S${ilk.x - 6} 96 ${ilk.x} ${Math.max(176, ilk.y - 40)} L${ilk.x} ${ilk.y}`;
      yer.forEach((p, q) => {
        const yan = q % 2 ? A : -A;
        const son = yer[q + 1] ?? { x: p.x, y: r.height + 60 };
        const h = (son.y - p.y) * 0.36;
        devam += ` C${p.x + yan} ${p.y + h} ${son.x + yan} ${son.y - h} ${son.x} ${son.y}`;
      });
      const d = `M${n(CIKIS.x0, RH - TAS)} L${n(CIKIS.x1, RH)}${devam}`;
      isaretY = yer.map((p) => p.y);
      boyu = r.height;
      ustSinir = -tas;
      s.style.top = `${ustSinir}px`;
      s.style.height = `${r.height + tas}px`;
      s.querySelector("[data-tasi]")!.setAttribute("transform", `translate(0 ${tas})`);
      s.querySelectorAll("linearGradient").forEach((g) => g.setAttribute("y1", String(ustSinir)));
      for (const p of yollar) {
        p.setAttribute("d", d);
        const serit = p.dataset.tur === "serit";
        p.style.strokeWidth = `${serit ? Math.max(2, SERIT.en * k) : kalin}px`;
        if (serit) {
          p.style.strokeDasharray = `${SERIT.dolu * k} ${SERIT.bos * k}`;
          p.style.strokeDashoffset = String(SERIT.kayma * k);
        }
        if (p.dataset.alt) p.setAttribute("transform", `translate(${-kalin * 0.035} ${kalin * 0.085})`);
      }
      Lyol = yollar[0].getTotalLength();
      for (const p of boya) p.style.strokeDasharray = `${Lyol} ${Lyol}`;
      Lek = Math.hypot((CIKIS.x1 - CIKIS.x0) * k, tas);
      iz.setAttribute("d", RESIM_YOLU(n));
      Lresim = iz.getTotalLength();
      iz.setAttribute("d", RESIM_YOLU(n) + devam);
      Liz = iz.getTotalLength();
      nokta = Array.from({ length: N + 1 }, (_, i) => iz.getPointAtLength((Liz * i) / N));
      ev = EV * k;
      olcekSon = genis ? 1 : 0.74;
      if (!giris) simdi = hedef();
      ciz();
    };
    kur();
    const ro = new ResizeObserver(kur);
    ro.observe(b);
    const birak = mezunDinle((sure) => {
      gorunur = sure !== null;
      if (sure && scrollY <= 40) {
        giris = { bas: performance.now(), sure };
        simdi = ev * 0.06;
      }
      if (!giris) simdi = hedef();
      ciz();
      uyan();
    });
    // Haber hiç gelmezse (ör. sayfa ortasından açıldıysa) figür yine de görünür
    const yedek = setTimeout(() => {
      if (gorunur) return;
      gorunur = true;
      uyan();
      ciz();
    }, 9000);
    addEventListener("scroll", uyan, { passive: true });
    return () => {
      ro.disconnect();
      birak();
      clearTimeout(yedek);
      removeEventListener("scroll", uyan);
      cancelAnimationFrame(kare);
    };
  }, [bolum]);
}

export function Duraklar() {
  const bolum = useRef<HTMLElement>(null);
  useYol(bolum);
  return (
    <section ref={bolum} id="adimlar" className="relative scroll-mt-20 pb-40 pt-40 md:pt-24">
      <svg data-yol className={styles.yolSvg} style={{ opacity: 0 }} aria-hidden>
        <defs>
          {(
            [
              ["yol-zemin-alt", "#cfd8df", 0.96, 1],
              ["yol-zemin", "#e3e9ee", 0.96, 1],
              ["yol-boya-alt", "#e2b53c", 0.1, 0.55],
              ["yol-boya", "#ffdf74", 0.1, 0.55],
              ["yol-serit", "#ffffff", 0.1, 0.55],
            ] as const
          ).map(([id, renk, bas, son]) => (
            <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="0">
              <stop offset={bas} stopColor={renk} stopOpacity="0" />
              <stop offset={son} stopColor={renk} />
            </linearGradient>
          ))}
        </defs>
        <path data-iz fill="none" />
        <g data-tasi fill="none" strokeLinejoin="round">
          <path data-tur="govde" data-alt="1" stroke="url(#yol-zemin-alt)" />
          <path data-tur="govde" stroke="url(#yol-zemin)" />
          <path data-tur="govde" data-alt="1" data-boya="1" stroke="url(#yol-boya-alt)" strokeLinecap="round" />
          <path data-tur="govde" data-boya="1" stroke="url(#yol-boya)" strokeLinecap="round" />
          <path data-tur="serit" stroke="url(#yol-serit)" />
        </g>
      </svg>
      <div data-mezun className={styles.yolcu} style={{ backgroundImage: `url(${yuruyen.src})`, opacity: 0 } as CSSProperties} aria-hidden />

      <div className="relative z-[1] mx-auto w-full max-w-6xl px-5">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6, ease: EASE }} className="max-w-[460px] pl-14 md:pl-0">
          <h2 className="font-display text-[34px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[46px]">
            Dört durakta başvuruya hazırsın.
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-soluk">Yol hep aynı: önce CV, sonra eksikler, sonra ilanlar, en son başvuru.</p>
        </motion.div>
        <ol className="mt-16 space-y-20 md:mt-24 md:space-y-28">
          {DURAKLAR.map((d, i) => {
            const solda = i % 2 === 0;
            return (
              <li key={d.h} className="relative grid grid-cols-1 items-center gap-x-0 gap-y-11 pl-14 md:grid-cols-[minmax(0,1fr)_232px_minmax(0,1fr)] md:gap-y-6 md:pl-0">
                <motion.div
                  initial={{ opacity: 0, x: solda ? -48 : 48, y: 20 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.75, ease: EASE }}
                  className={`relative min-w-0 ${solda ? "md:order-1" : "md:order-3"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={d.nesne.src}
                    width={d.nesne.width}
                    height={d.nesne.height}
                    alt=""
                    loading="lazy"
                    className={`${styles.nesne} -top-[52px] right-1 !w-[84px] sm:!w-[104px] ${solda ? "md:-left-2 md:right-auto xl:-left-14" : "md:-right-2 xl:-right-14"} md:-top-[92px] md:!w-[132px]`}
                    style={{ "--aci": `${d.aci}deg` } as CSSProperties}
                  />
                  <div className="overflow-hidden rounded-3xl border border-cizgi bg-yuzey pt-6 shadow-[0_44px_80px_-52px_rgba(19,35,46,.6)]">{d.ui}</div>
                </motion.div>
                <div className="absolute left-0 top-1 md:static md:order-2 md:grid md:place-items-center">
                  <span data-durak className={`${styles.durakNo} max-md:!h-10 max-md:!w-10 max-md:!text-[17px]`} aria-hidden>
                    {i + 1}
                  </span>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
                  className={`max-md:row-start-1 ${solda ? "md:order-3" : "md:order-1 md:text-right"}`}
                >
                  <h3 className="font-display text-[26px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[32px]">{d.h}</h3>
                  <p className={`mt-3 max-w-[400px] text-[16.5px] leading-relaxed text-soluk ${solda ? "" : "md:ml-auto"}`}>{d.p}</p>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
