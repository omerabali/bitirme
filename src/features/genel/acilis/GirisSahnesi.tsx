"use client";
// Giriş filmi tek çekimdir. Gece, CV'ye çok yakında başlar: kalemin çizdiği satır ışıldar, ışık sayfadan taşıp yola dönüşür,
// kamera yolla birlikte geri çekilir, yolun geçtiği her iş yerinin ışığı yanar, en sonda gün doğar.
// Video dosyası yoktur: sahne, aynı resmin gece / gün doğumu / gündüz hâllerinden kesilen katmanlarla kurulur.
import { useCallback, useEffect, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import styles from "./acilis.module.css";
import { BINALAR, GECE, GECE_CV, GUNDUZ, KALEM, RH, RW, SAFAK, SAHNE_BOYU, YOL, type Kutu } from "./gorsel";
import { DAR, GENIS, kameraKareleri, KAMERA_SURE, pozCss } from "./kamera";
import { saatiIsle, safakPayi, sinir, yumusak } from "./saat";
import { mezunYurut } from "./yurutme";

/** İşaretli satır → kavşak → sayfanın önünden çıkış */
const ANA = "M560 1322 L1012 1167 L1100 1138 C1180 1112 1262 1080 1330 1078 C1352 1078 1362 1083 1372 1091 L1458 1170 L1697 1387 L1862 1552";
/** Kavşaktan arkaya giden kol */
const KOL = "M1200 1105 C1262 1086 1302 1056 1296 1032 C1290 1012 1282 1003 1277 990 C1262 950 1270 922 1300 901 C1330 878 1390 862 1445 846 L2160 624";
/** İşaretli satırın başı ve sonu (x) */
const SATIR = [566, 1006] as const;

/** Çizgi ucu yuvarlak olduğu için başlangıçta biraz geriden başlar; yoksa ucu görünür */
const BOSTA = 1.08;

/** CV kâğıdının sınırı: ışık yalnızca kâğıdın üstüne yayılır, boşluğa taşmaz */
const KAGIT = "M152 962 L180 940 L1760 428 L1850 424 L1900 440 L1960 470 L2560 935 L2612 985 L2636 1020 L2640 1050 L2618 1085 L2580 1108 L1240 1536 L604 1536 L160 1008 Z";
/** Işığın kâğıda yayılan halkaları (genişlik) */
const ISILTI = [390, 344, 300, 260, 222, 188, 158, 132, 112, 96];

/* Filmin saatleri (ms) */
const BASLA = 420;
const KALEM_SURE = 2000;
const KOL_GEC = BASLA + 1180;
const ILK_BINA = BASLA + 1640;
const ARA = 205;
const BINA_SURE = 760;
const SAFAK_ARA = 800;
const SAFAK_SURE = 2700;
/** Kare bekçisi: ilk 700 ms'de bundan az kare çizilebildiyse film hızla sonuna götürülür */
const BEKCI = { sure: 700, enAz: 12 };

const yuzde = ([x, y, en]: Kutu): CSSProperties => ({ left: `${(x / RW) * 100}%`, top: `${(y / RH) * 100}%`, width: `${(en / RW) * 100}%` });
/** Bir binanın içindeki parçanın, binanın kutusuna göre yeri */
const icinde = ([x, y, en]: Kutu, [bx, by, ben, bboy]: Kutu): CSSProperties => ({ left: `${((x - bx) / ben) * 100}%`, top: `${((y - by) / bboy) * 100}%`, width: `${(en / ben) * 100}%` });

/** Sahnenin içinde durduğu giriş bölümü: saat ve durum bilgisi onun üstünde yazılıdır */
const bolumu = (el: Element | null) => el?.closest<HTMLElement>("section[data-asama]") ?? null;

/** Gece ile gündüz arasındaki yol gün doğumunda biraz oyalanır */
const gunSeyri = (x: number) => (x < 0.42 ? 0.5 * yumusak(x / 0.42) : x < 0.55 ? 0.5 : 0.5 + 0.5 * yumusak((x - 0.55) / 0.45));

export type SahneKolu = {
  /** Saati doğrudan ayarlar: 0 gece · 0.5 gün doğumu · 1 gündüz */
  saatYaz: (v: number) => void;
  /** Saati verilen değere doğru akıtır */
  saatGit: (hedef: number) => void;
  /** Filmi hızla sonuna götürür */
  gec: () => void;
};

type Ozellik = {
  kol: Ref<SahneKolu>;
  hazir: boolean;
  /** Tanıtım turu akıyor mu; durdurulunca kendiliğinden süren hareketler de durur */
  akiyor: boolean;
  gorunur: boolean;
  /** Işığın gittiği iş yerinin kimliği */
  secili: string | null;
  satir: ReactNode;
  ustCizim: ReactNode;
  children: ReactNode;
  onBitti: () => void;
  onSaat: (v: number) => void;
};

export function GirisSahnesi({ kol, hazir, akiyor, gorunur, secili, satir, ustCizim, children, onBitti, onSaat }: Ozellik) {
  const sahne = useRef<HTMLDivElement>(null);
  const saat = useRef(0);
  const saatKare = useRef(0);
  const film = useRef<{ hizlan: () => void; birak: () => void } | null>(null);

  const saatYaz = useCallback(
    (v: number) => {
      saat.current = v;
      const b = bolumu(sahne.current);
      if (b) saatiIsle(b, v);
      onSaat(v);
    },
    [onSaat],
  );

  const saatGit = useCallback(
    (hedef: number, sure = SAFAK_SURE) => {
      cancelAnimationFrame(saatKare.current);
      const bas = performance.now();
      const ilk = saat.current;
      const tam = Math.abs(hedef - ilk) > 0.9;
      const adim = (an: number) => {
        const x = sinir(0, (an - bas) / (tam ? sure : 900), 1);
        const e = tam ? (hedef > ilk ? gunSeyri(x) : 1 - gunSeyri(x)) : ilk + (hedef - ilk) * yumusak(x);
        saatYaz(x === 1 ? hedef : e);
        if (x < 1) saatKare.current = requestAnimationFrame(adim);
      };
      saatKare.current = requestAnimationFrame(adim);
    },
    [saatYaz],
  );

  useImperativeHandle(
    kol,
    () => ({
      saatYaz: (v) => {
        cancelAnimationFrame(saatKare.current);
        saatYaz(v);
      },
      saatGit,
      gec: () => film.current?.hizlan(),
    }),
    [saatGit, saatYaz],
  );

  /* ---------- Film ---------- */
  useEffect(() => {
    const k = sahne.current;
    if (!k) return;
    const hareketler: Animation[] = [];
    const sayac: ReturnType<typeof setTimeout>[] = [];
    let iptal = false;
    let hizli = false;
    /** Film oynatılamıyorsa doğrudan gündüz sahnesi */
    const sonaGec = () => {
      if (iptal) return;
      saatYaz(1);
      onBitti();
      mezunYurut(0);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sonaGec();
      return;
    }
    saatYaz(0);
    mezunYurut(null);

    const ekle = (el: Element | null, kareler: Keyframe[], o: KeyframeAnimationOptions) => {
      if (!el) return null;
      const h = el.animate(kareler, { fill: "both", ...o });
      if (hizli) h.updatePlaybackRate(6);
      hareketler.push(h);
      return h;
    };

    // Zayıf bir bilgisayarda film takıla takıla oynamasın
    let bekciKare = 0;
    const bekci = (bas: number, kac: number) => {
      bekciKare = requestAnimationFrame((an) => {
        if (an - bas < BEKCI.sure) bekci(bas, kac + 1);
        else if (kac < BEKCI.enAz) film.current?.hizlan();
      });
    };

    const oynat = () => {
      if (iptal) return;
      bekci(performance.now(), 0);
      const genis = (bolumu(k)?.clientWidth ?? 0) > 1080;
      ekle(k.querySelector("[data-kamera]"), kameraKareleri(genis ? GENIS : DAR), { duration: KAMERA_SURE })?.finished.then(
        () => !iptal && mezunYurut(hizli ? 700 : 1900),
        () => {},
      );

      // Kalem, bıraktığı ışık ve satırdaki yazının mürekkebi aynı saatle ilerler: satırda yavaş, yolda hızlı
      const ana = k.querySelector<SVGPathElement>("mask [data-ana]")!;
      const L = ana.getTotalLength();
      const olcek = k.clientWidth / RW;
      const kalemKare: Keyframe[] = [];
      const cizgiKare: Keyframe[] = [];
      const satirKare: Keyframe[] = [];
      const bantKare: Keyframe[] = [];
      for (let i = 0; i <= 52; i++) {
        const q = i / 52;
        const p = ana.getPointAtLength(q * L);
        const offset = Math.pow(q, 1 / 1.75);
        const yazili = sinir(0, (p.x - SATIR[0]) / (SATIR[1] - SATIR[0]), 1);
        kalemKare.push({ offset, transform: `translate(${((p.x - KALEM.uc[0]) * olcek).toFixed(1)}px, ${((p.y - KALEM.uc[1]) * olcek).toFixed(1)}px) rotate(${(4 * Math.sin(q * 9)).toFixed(2)}deg)` });
        cizgiKare.push({ offset, strokeDashoffset: BOSTA * (1 - q) });
        satirKare.push({ offset, clipPath: `inset(-20% ${((1 - yazili) * 100).toFixed(1)}% -20% 0)` });
        bantKare.push({ offset, strokeDashoffset: BOSTA * (1 - yazili) });
      }
      const cizim = { duration: KALEM_SURE, delay: BASLA };
      ekle(k.querySelector("[data-kalem]"), kalemKare, cizim);
      ekle(k.querySelector("[data-kalem-ic]"), [{ opacity: 0, transform: "translateY(-60%)" }, { opacity: 1, transform: "none", offset: 0.16 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: KALEM_SURE + 300, delay: BASLA - 300, easing: "ease-out" });
      k.querySelectorAll("[data-ana]").forEach((el) => ekle(el, cizgiKare, cizim));
      k.querySelectorAll("[data-kol]").forEach((el) => ekle(el, [{ strokeDashoffset: BOSTA }, { strokeDashoffset: 0 }], { duration: 900, delay: KOL_GEC, easing: "cubic-bezier(.4,0,.3,1)" }));
      ekle(k.querySelector("[data-satir-yazi]"), satirKare, cizim);
      ekle(k.querySelector("[data-bant]"), bantKare, cizim);

      let son: Animation | null = null;
      BINALAR.forEach((b, i) => {
        const el = k.querySelector(`[data-yapi="${b.id}"]`);
        const delay = ILK_BINA + i * ARA;
        son = ekle(
          el,
          [
            { opacity: 0, transform: "scale(.62,.05)", easing: "cubic-bezier(.2,.7,.3,1)" },
            { opacity: 1, offset: 0.12 },
            { transform: "scale(1.035,1.11)", offset: 0.48, easing: "ease-in-out" },
            { transform: "scale(.992,.96)", offset: 0.72, easing: "ease-in-out" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: BINA_SURE, delay },
        );
        // Pencereler bir an titreyip yanar
        ekle(el?.querySelector("[data-gece]") ?? null, [{ filter: "brightness(.36) saturate(.55)" }, { filter: "brightness(.36) saturate(.55)", offset: 0.3 }, { filter: "brightness(1.25)", offset: 0.42 }, { filter: "brightness(.5)", offset: 0.54 }, { filter: "brightness(1.12)", offset: 0.74 }, { filter: "none" }], { duration: 900, delay: delay + 60 });
      });
      ekle(k.querySelector("[data-gece-zemin]"), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: ILK_BINA + 6 * ARA + 260, easing: "ease-in-out" });

      // Son ışık da yanınca gün doğar
      const gunResimleri = [...k.querySelectorAll<HTMLImageElement>("[data-gun-resmi]")].map((r) => r.decode().catch(() => {}));
      (son as Animation | null)?.finished.then(
        () => {
          const dog = () => {
            if (iptal) return;
            saatGit(1, hizli ? 1000 : SAFAK_SURE);
            sayac.push(setTimeout(() => !iptal && onBitti(), hizli ? 500 : SAFAK_SURE * 0.66));
          };
          Promise.race([Promise.all(gunResimleri), new Promise((r) => setTimeout(r, 6000))]).then(() => {
            if (!iptal) sayac.push(setTimeout(dog, hizli ? 0 : SAFAK_ARA));
          });
        },
        () => {},
      );
    };

    film.current = {
      hizlan: () => {
        if (hizli || iptal) return;
        hizli = true;
        hareketler.forEach((h) => h.updatePlaybackRate(6));
      },
      birak: () => hareketler.splice(0).forEach((h) => h.cancel()),
    };
    const kaydi = () => scrollY > 90 && film.current?.hizlan();
    addEventListener("scroll", kaydi, { passive: true });

    // Sayfa arka planda açıldıysa film, sekmeye bakılınca başlar
    const gorunce = (is: () => void) => {
      if (!document.hidden) return is();
      const bak = () => {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", bak);
        is();
      };
      document.addEventListener("visibilitychange", bak);
    };

    // Gece katmanları hazır olunca başlar; bağlantı yavaşsa beklemeden son kareye geçilir
    const yolResmi = new Image();
    yolResmi.src = YOL.src;
    let karar = false;
    const kararVer = (oynasin: boolean) => () => {
      if (karar || iptal) return;
      karar = true;
      if (oynasin) gorunce(oynat);
      else sonaGec();
    };
    sayac.push(setTimeout(kararVer(false), 5000));
    Promise.all([yolResmi.decode(), ...[...k.querySelectorAll<HTMLImageElement>("[data-film]")].map((r) => r.decode())]).then(kararVer(true), kararVer(false));
    return () => {
      iptal = true;
      film.current = null;
      removeEventListener("scroll", kaydi);
      sayac.forEach(clearTimeout);
      cancelAnimationFrame(saatKare.current);
      cancelAnimationFrame(bekciKare);
      hareketler.forEach((h) => h.cancel());
    };
  }, [onBitti, saatGit, saatYaz]);

  // Film bitince son kareyi artık CSS tutar; hareketler bırakılır
  useEffect(() => {
    if (hazir) film.current?.birak();
  }, [hazir]);

  /* ---------- Derinlik: fareyle ve kendiliğinden, yüksek yapılar zemine göre hafifçe yatar ---------- */
  useEffect(() => {
    const b = bolumu(sahne.current);
    if (!b || !hazir || !gorunur || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const yapilar = [...b.querySelectorAll<HTMLElement>("[data-yatan]")];
    const etiketler = [...b.querySelectorAll<HTMLElement>("[data-boy]")];
    const fareli = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let hx = 0;
    let hy = 0;
    let x = 0;
    let y = 0;
    let zaman = 0;
    let onceki = performance.now();
    let kare = 0;
    const fare = (e: PointerEvent) => {
      hx = (e.clientX / innerWidth) * 2 - 1;
      hy = (e.clientY / innerHeight) * 2 - 1;
    };
    const dongu = (an: number) => {
      const dt = sinir(0, an - onceki, 60);
      onceki = an;
      if (akiyor) zaman += dt;
      const guc = 1 - safakPayi(saat.current); // gün doğumu resminde binalar ayrı katman değildir; o sırada düz dururlar
      const yon = 1 - Math.exp(-dt / 260);
      x += ((hx * 0.9 + (akiyor ? 0.6 * Math.sin(zaman / 1700) : 0)) * guc - x) * yon;
      y += ((hy * 0.6 + (akiyor ? 0.45 * Math.sin(zaman / 1250) : 0)) * guc - y) * yon;
      for (const el of yapilar) el.style.transform = `skewX(${(x * 1.35).toFixed(3)}deg) scaleY(${(1 - y * 0.013).toFixed(4)})`;
      for (const el of etiketler) {
        const boy = Number(el.dataset.boy);
        el.style.translate = `${(-x * 0.02357 * boy).toFixed(2)}cqw ${(y * 0.013 * boy).toFixed(2)}cqw`;
      }
      kare = requestAnimationFrame(dongu);
    };
    if (fareli) addEventListener("pointermove", fare, { passive: true });
    kare = requestAnimationFrame(dongu);
    return () => {
      removeEventListener("pointermove", fare);
      cancelAnimationFrame(kare);
    };
  }, [hazir, gorunur, akiyor]);

  /* ---------- Seçilen mesleğin iş yeri yanıt verir: bina esner, çalışan zıplar ---------- */
  useEffect(() => {
    if (!secili || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = sahne.current?.querySelector(`[data-yapi="${secili}"]`);
    if (!el) return;
    const delay = 950;
    const h = [el.animate([{ transform: "scale(1)" }, { transform: "scale(1.03,1.075)", offset: 0.35 }, { transform: "scale(.995,.98)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 560, delay, easing: "ease-out" })];
    const zipla = (d: number, y: number): Keyframe[] => [{ transform: "none", offset: d }, { transform: "scale(1.08,.9)", offset: d + 0.06, easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: `translateY(${y}%) scale(.96,1.06)`, offset: d + 0.22, easing: "cubic-bezier(.6,0,.8,.4)" }, { transform: "scale(1.06,.93)", offset: d + 0.38 }];
    const kisi = el.querySelector("[data-kisi]");
    if (kisi) h.push(kisi.animate([...zipla(0, -26), ...zipla(0.42, -15), { transform: "none", offset: 0.9 }, { transform: "none" }], { duration: 1250, delay: delay + 200 }));
    const far = el.querySelector("[data-far]");
    if (far) h.push(far.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.35 }, { opacity: 1, offset: 0.55 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, delay: delay + 200 }));
    return () => h.forEach((a) => a.cancel());
  }, [secili]);

  return (
    <>
      <div className={styles.gok} aria-hidden>
        <div className={styles.gokGece} />
        <div data-safak className={styles.gokSafak} />
      </div>
      <div ref={sahne} className={styles.sahne} data-sahne>
        <div className={styles.kadraj} role="img" aria-label="Bir CV sayfasındaki sarı işaretli satır yola dönüşüyor; yol klinik, fırın, oto servis, anaokulu, şantiye, ofis ve kuaför olan küçük bir mahalleye çıkıyor.">
          <div data-kamera className={styles.kamera} style={{ "--ilk-genis": pozCss(GENIS[0]), "--ilk-dar": pozCss(DAR[0]) } as CSSProperties}>
            <div className={styles.yatak} />
            <div className={styles.geceKat}>
              {/* İlk kare: boş gece CV'si */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-film {...GECE_CV} sizes={SAHNE_BOYU} alt="" width={RW} height={RH} className={styles.resim} fetchPriority="high" />
              <svg className={styles.cizim} viewBox={`0 0 ${RW} ${RH}`}>
                <mask id="yol-acilisi" maskUnits="userSpaceOnUse" x="0" y="0" width={RW} height={RH}>
                  <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 3">
                    <path data-ana d={ANA} pathLength={1} strokeWidth={176} strokeDashoffset={BOSTA} />
                    <path data-kol d={KOL} pathLength={1} strokeWidth={176} strokeDashoffset={BOSTA} />
                  </g>
                </mask>
                <clipPath id="kagit-siniri">
                  <path d={KAGIT} />
                </clipPath>
                {/* Işığın kâğıda yayılması: üst üste binen geniş, soluk çizgiler */}
                <g clipPath="url(#kagit-siniri)" fill="none" stroke="#ffd84a" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 3">
                  {ISILTI.map((en) => (
                    <g key={en} strokeWidth={en} strokeOpacity={0.026}>
                      <path data-ana d={ANA} pathLength={1} strokeDashoffset={BOSTA} />
                      <path data-kol d={KOL} pathLength={1} strokeDashoffset={BOSTA} />
                    </g>
                  ))}
                </g>
                <image href={YOL.src} x={YOL.kutu[0]} y={YOL.kutu[1]} width={YOL.kutu[2]} height={YOL.kutu[3]} mask="url(#yol-acilisi)" />
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-film data-gece-zemin {...GECE} sizes={SAHNE_BOYU} alt="" width={RW} height={RH} className={`${styles.resim} ${styles.geceZemin}`} />
            </div>
            <div className={styles.gunKat}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-gun-resmi {...GUNDUZ} sizes={SAHNE_BOYU} alt="" width={RW} height={RH} className={styles.resim} fetchPriority="low" />
            </div>
            {BINALAR.map((b) => (
              <div key={b.id} data-yatan className={styles.yapi} style={{ ...yuzde(b.kutu), aspectRatio: `${b.kutu[2]} / ${b.kutu[3]}`, zIndex: 3 + b.on }}>
                <div data-yapi={b.id} className={styles.yapiIc}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img data-film data-gece src={b.gece} alt="" className={`${styles.kat} ${styles.geceKat}`} />
                  <div className={`${styles.kat} ${styles.gunKat}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-gun-resmi src={b.gunduz} alt="" className={styles.kat} fetchPriority="low" />
                    {b.kisi && (
                      <div className={`${styles.kisi} ${b.kisi.yuk ? styles.yuk : ""}`} style={icinde(b.kisi.kutu, b.kutu)}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img data-gun-resmi data-kisi={b.kisi.yuk ? undefined : true} src={b.kisi.src} alt="" fetchPriority="low" />
                      </div>
                    )}
                  </div>
                  {b.id === "kuafor" && (
                    <span className={styles.berber} style={{ ...icinde([2127.5, 979, 22.5, 0], b.kutu), height: `${(44 / b.kutu[3]) * 100}%` }}>
                      <i />
                    </span>
                  )}
                  {b.id === "servis" && <span data-far className={styles.far} style={icinde([1690, 920, 100, 0], b.kutu)} />}
                  {b.id === "santiye" && <span className={`${styles.ikaz} ${styles.geceKat}`} style={icinde([1751, 253, 40, 0], b.kutu)} />}
                </div>
              </div>
            ))}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-safak data-gun-resmi {...SAFAK} sizes="(max-width: 700px) 340px, min(112vw, 2124px)" alt="" className={`${styles.resim} ${styles.safakResim}`} fetchPriority="low" />
            <svg className={`${styles.cizim} ${styles.ustCizim}`} viewBox={`0 0 ${RW} ${RH}`}>
              <line data-bant x1={SATIR[0]} y1="1321" x2={SATIR[1]} y2="1171" pathLength={1} className={styles.bant} />
              {ustCizim}
            </svg>
            {satir}
            <div data-kalem className={styles.kalem} style={{ width: `${(KALEM.en / RW) * 100}%` }}>
              <div data-kalem-ic className={styles.kalemIc}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img data-film src={KALEM.src} width={KALEM.en} height={KALEM.boy} alt="" />
              </div>
            </div>
          </div>
        </div>
        {children}
      </div>
    </>
  );
}
