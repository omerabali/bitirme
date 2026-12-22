"use client";
// Giriş canlandırması: kalem CV satırını işaretler, işaret yola dönüşür, yol geçtikçe iş yerleri sayfadan yükselir.
// Bütün parçalar aynı resimden kesildiği için sonunda resmin kendisiyle birebir örtüşür.
import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./acilis.module.css";
import { BINALAR, BOS, KALEM, RH, RW, YOL } from "./gorsel";
import { mezunYurut } from "./yurutme";

/** İşaretli satır → kavşak → sayfanın önünden çıkış */
const ANA = "M560 1322 L1012 1167 L1100 1138 C1180 1112 1262 1080 1330 1078 C1352 1078 1362 1083 1372 1091 L1458 1170 L1697 1387 L1862 1552";
/** Kavşaktan arkaya giden kol */
const KOL = "M1200 1105 C1262 1086 1302 1056 1296 1032 C1290 1012 1282 1003 1277 990 C1262 950 1270 922 1300 901 C1330 878 1390 862 1445 846 L2160 624";

/** Çizgi ucu yuvarlak olduğu için başlangıçta biraz geriden başlar; yoksa ucu görünür */
const BOSTA = 1.08;

const BASLA = 350;
const KALEM_SURE = 2050;
const KOL_GEC = BASLA + 1250;
const ILK_BINA = BASLA + 1750;
const ARA = 215;
const BINA_SURE = 760;
const MEZUN = BASLA + 2350;

const yuzde = ([x, y, en]: readonly number[]): CSSProperties => ({ left: `${(x / RW) * 100}%`, top: `${(y / RH) * 100}%`, width: `${(en / RW) * 100}%` });

export function GirisSahnesi({ onBitti, secili }: { onBitti: () => void; secili: number | null }) {
  const kok = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const k = kok.current;
    if (!k) return;
    const hareketler: Animation[] = [];
    let iptal = false;
    let zaman: ReturnType<typeof setTimeout> | undefined;
    const bitir = () => {
      if (!iptal) onBitti();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bitir();
      mezunYurut(0);
      return;
    }
    mezunYurut(null);

    const oynat = () => {
      if (iptal) return;
      const ekle = (el: Element | null, kareler: Keyframe[], o: KeyframeAnimationOptions) => {
        if (el) hareketler.push(el.animate(kareler, { fill: "both", ...o }));
      };
      // Kalem ve arkasında bıraktığı çizgi aynı saatle ilerler: satırda yavaş, yolda hızlı
      const ana = k.querySelector<SVGPathElement>("[data-ana]")!;
      const L = ana.getTotalLength();
      const olcek = k.clientWidth / RW;
      const kalemKare: Keyframe[] = [];
      const cizgiKare: Keyframe[] = [];
      for (let i = 0; i <= 44; i++) {
        const q = i / 44;
        const p = ana.getPointAtLength(q * L);
        const offset = Math.pow(q, 1 / 1.75);
        const egim = 4 * Math.sin(q * 9);
        kalemKare.push({ offset, transform: `translate(${((p.x - KALEM.uc[0]) * olcek).toFixed(1)}px, ${((p.y - KALEM.uc[1]) * olcek).toFixed(1)}px) rotate(${egim.toFixed(2)}deg)` });
        cizgiKare.push({ offset, strokeDashoffset: BOSTA * (1 - q) });
      }
      ekle(k.querySelector("[data-kalem]"), kalemKare, { duration: KALEM_SURE, delay: BASLA });
      ekle(k.querySelector("[data-kalem] img"), [{ opacity: 0, transform: "translateY(-70%)" }, { opacity: 1, transform: "none", offset: 0.16 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: KALEM_SURE + 250, delay: BASLA - 250, easing: "ease-out" });
      ekle(ana, cizgiKare, { duration: KALEM_SURE, delay: BASLA });
      ekle(k.querySelector("[data-kol]"), [{ strokeDashoffset: BOSTA }, { strokeDashoffset: 0 }], { duration: 900, delay: KOL_GEC, easing: "cubic-bezier(.4,0,.3,1)" });
      ekle(k.querySelector("[data-bos]"), [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: ILK_BINA - 450, easing: "ease-out" });
      k.querySelectorAll("[data-bina]").forEach((el, i) =>
        ekle(
          el,
          [
            { opacity: 0, transform: "scale(.62,.05)", easing: "cubic-bezier(.2,.7,.3,1)" },
            { opacity: 1, offset: 0.12 },
            { transform: "scale(1.035,1.11)", offset: 0.48, easing: "ease-in-out" },
            { transform: "scale(.992,.96)", offset: 0.72, easing: "ease-in-out" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: BINA_SURE, delay: ILK_BINA + i * ARA },
        ),
      );
      zaman = setTimeout(() => mezunYurut(1900), MEZUN);
      hareketler[hareketler.length - 1].finished.then(bitir, () => {});
    };

    // Katmanlar hazır olunca başlar; bağlantı yavaşsa beklemeden son kareye geçilir
    const resimler = [...k.querySelectorAll("img")].map((i) => i.decode());
    const svgResim = new Image();
    svgResim.src = YOL.src;
    let karar = false;
    const gec = setTimeout(() => {
      karar = true;
      bitir();
      mezunYurut(0);
    }, 4000);
    Promise.all([...resimler, svgResim.decode()]).then(
      () => {
        if (karar || iptal) return;
        clearTimeout(gec);
        oynat();
      },
      () => {
        if (karar || iptal) return;
        clearTimeout(gec);
        bitir();
        mezunYurut(0);
      },
    );
    return () => {
      iptal = true;
      clearTimeout(gec);
      clearTimeout(zaman);
      hareketler.forEach((h) => h.cancel());
    };
  }, [onBitti]);

  // Seçilen mesleğin iş yeri küçük bir hareketle yanıt verir
  useEffect(() => {
    if (secili === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = kok.current?.querySelector(`[data-bina="${secili}"]`);
    el?.animate([{ transform: "scale(1)" }, { transform: "scale(1.03,1.075)", offset: 0.35 }, { transform: "scale(.995,.98)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 560, delay: 950, easing: "ease-out" });
  }, [secili]);

  return (
    <div ref={kok} className={styles.katmanlar} aria-hidden>
      <div className={styles.alttaki}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-bos src={BOS.src} alt="" className={styles.parca} style={yuzde(BOS.kutu)} />
        <svg className={styles.cizim} viewBox={`0 0 ${RW} ${RH}`}>
          <mask id="yol-acilisi" maskUnits="userSpaceOnUse" x="0" y="0" width={RW} height={RH}>
            <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 3">
              <path data-ana d={ANA} pathLength={1} strokeWidth={176} strokeDashoffset={BOSTA} />
              <path data-kol d={KOL} pathLength={1} strokeWidth={176} strokeDashoffset={BOSTA} />
            </g>
          </mask>
          <image href={YOL.src} x={YOL.kutu[0]} y={YOL.kutu[1]} width={YOL.kutu[2]} height={YOL.kutu[3]} mask="url(#yol-acilisi)" />
        </svg>
      </div>
      {BINALAR.map((b, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={b.id} data-bina={i} src={b.src} alt="" className={`${styles.parca} ${styles.bina}`} style={{ ...yuzde(b.kutu), zIndex: 3 + b.on }} />
      ))}
      <div data-kalem className={styles.kalem} style={{ width: `${(KALEM.en / RW) * 100}%` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={KALEM.src} width={KALEM.en} height={KALEM.boy} alt="" />
      </div>
    </div>
  );
}
