"use client";
// Açılışın ilk ekranı: gece CV'deki satır ışıldar, ışık yola dönüşür, yol her meslekten iş yerine çıkar ve gün doğar.
// Film ve sahne GirisSahnesi'nde. Resmin üstündeki etiketler, satır ve kart gerçek HTML'dir.
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight, Check, FastForward, Moon, Pause, Play, RotateCcw, Sun } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Avatar } from "@/components/kit";
import { EASE } from "@/components/motion";
import styles from "./acilis.module.css";
import { BINALAR, RH, RW } from "./gorsel";
import { GirisSahnesi, type SahneKolu } from "./GirisSahnesi";
import { karsilanan, MESLEKLER, type Meslek } from "./veri";

/** Etiketlerin resimdeki yeri (iş yerinin çatısı) */
const YER: Record<Meslek["id"], [number, number]> = {
  klinik: [1226, 496],
  firin: [1556, 424],
  servis: [1612, 776],
  anaokulu: [1862, 976],
  santiye: [1968, 366],
  ofis: [2022, 508],
  kuafor: [2352, 776],
};

/** Etiketin, binanın yere bastığı çizgiden yüksekliği (genişliğin yüzdesi): bina yatınca etiket de onunla kayar */
const yukseklik = (id: Meslek["id"]) => {
  const [, y, , boy] = BINALAR.find((b) => b.id === id)!.kutu;
  return ((y + boy * 0.88 - YER[id][1]) / RW) * 100;
};

/* İşaretli satırdan iş yerlerine giden yollar (resim pikseli) */
const KAVSAK = "M1012 1167 L1100 1138";
const YUKARI = `${KAVSAK} C1160 1118 1216 1102 1258 1083 C1290 1068 1302 1050 1296 1032 C1290 1012 1282 1003 1277 990 C1268 970 1264 958 1268 944 C1274 922 1284 912 1300 901 C1318 889 1336 880 1358 872`;
const ASAGI = `${KAVSAK} C1180 1112 1262 1080 1330 1078 C1352 1078 1362 1083 1372 1091 L1458 1170 L1512 1220`;
const YOL: Record<Meslek["id"], string> = {
  klinik: YUKARI,
  servis: `${YUKARI} L1428 848`,
  firin: `${YUKARI} L1445 842 L1770 738 L1802 728`,
  santiye: `${YUKARI} L1445 842 L1770 738 L1890 697 L1940 680`,
  ofis: `${YUKARI} L1445 842 L1770 738 L1890 697 L1965 670`,
  anaokulu: ASAGI,
  kuafor: ASAGI,
};
const SURE = 5400;
/** Işığın satırdan iş yerine ulaşma süresi */
const VARIS_SURE = 950;

function IlanKarti({ m }: { m: Meslek }) {
  const n = karsilanan(m);
  return (
    <div className="overflow-hidden rounded-2xl border border-cizgi bg-yuzey text-left shadow-[0_30px_60px_-34px_rgba(19,35,46,.55)]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={m.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: EASE }}
          className="p-3.5"
        >
          <div className="flex items-center gap-2">
            <Avatar name={m.kurum} size={30} />
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold leading-tight">{m.ilan}</p>
              <p className="text-[11.5px] leading-snug text-soluk">{m.kurum}</p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-[12.5px] leading-snug">
            {m.sartlar.map((s) => (
              <li key={s.metin} className="flex items-start gap-2">
                <span
                  className={`mt-px grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full text-[10.5px] font-bold ${s.satir !== null ? "bg-uyum-acik text-uyum" : "bg-eksik-acik text-eksik"}`}
                  aria-hidden
                >
                  {s.satir !== null ? <Check size={11} strokeWidth={3} /> : "?"}
                </span>
                <span>
                  {s.metin}
                  {s.satir === null && <span className="block text-[11.5px] text-eksik">CV’nde yok, sana sorarız</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-cizgi pt-2.5 text-[12px] text-soluk">
            <span className="fosfor font-semibold text-murekkep">
              {n}/{m.sartlar.length} şart
            </span>{" "}
            CV’nde karşılanıyor
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function Giris() {
  const bolum = useRef<HTMLElement>(null);
  const kol = useRef<SahneKolu>(null);
  const surgu = useRef<HTMLInputElement>(null);
  const [asama, setAsama] = useState<"basla" | "hazir">("basla");
  const [gece, setGece] = useState(true); // yazıların rengi; sahnenin saati GirisSahnesi'nde akar
  const [tur, setTur] = useState(0); // "yeniden izle" sayacı
  const [yerlesti, setYerlesti] = useState(false);
  const [secili, setSecili] = useState(0); // CV satırı ve yoldaki ışık
  const [adim, setAdim] = useState(0); // kaç kez meslek değişti; 0 iken satır filmden kalan yazıdır
  const [varan, setVaran] = useState(0); // ışığın ulaştığı iş yeri: etiket ve kart
  const [akiyor, setAkiyor] = useState(true);
  const gorunur = useInView(bolum, { amount: 0.25 });
  const menuAltinda = useInView(bolum, { margin: "0px 0px -92% 0px", initial: true });
  const hazir = asama === "hazir";

  const bitti = useCallback(() => setAsama("hazir"), []);
  const saatDegisti = useCallback((v: number) => {
    setGece(v < 0.27);
    const s = surgu.current;
    if (!s) return;
    s.value = String(Math.round(v * 100));
    s.setAttribute("aria-valuetext", v < 0.3 ? "Gece" : v < 0.7 ? "Gün doğumu" : "Gündüz");
  }, []);

  // Etiketler sırayla çıktıktan sonra gecikme kalkar; seçim anında yanıt verir
  useEffect(() => {
    if (!hazir) return;
    const t = setTimeout(() => setYerlesti(true), 1300);
    return () => clearTimeout(t);
  }, [hazir]);

  // Meslekler sırayla gezilir; kullanıcı seçim yapınca, durdurunca ya da "hareketi azalt" açıksa gezilmez
  useEffect(() => {
    if (!hazir || !akiyor || !gorunur || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      setSecili((x) => (x + 1) % MESLEKLER.length);
      setAdim((n) => n + 1);
    }, SURE);
    return () => clearInterval(t);
  }, [hazir, akiyor, gorunur]);

  useEffect(() => {
    if (varan === secili) return;
    const t = setTimeout(() => setVaran(secili), VARIS_SURE);
    return () => clearTimeout(t);
  }, [secili, varan]);

  const yenidenIzle = () => {
    if (bolum.current) bolum.current.dataset.vakit = "gece";
    setAsama("basla");
    setGece(true);
    setYerlesti(false);
    setSecili(0);
    setAdim(0);
    setVaran(0);
    setAkiyor(true);
    setTur(tur + 1);
  };

  return (
    <section
      ref={bolum}
      className={styles.giris}
      data-asama={asama}
      data-vakit="gece"
      data-isik={gece ? "gece" : "gunduz"}
      data-menu={menuAltinda || undefined}
      data-yerlesti={yerlesti || undefined}
      data-duruyor={!akiyor || !gorunur || undefined}
    >
      <noscript>
        {/* JavaScript yoksa film oynamaz: ışıkları yanmış gece sahnesi durur */}
        <style>{`.${styles.kamera}{transform:none!important}.${styles.geceZemin},.${styles.yapiIc},.${styles.etiket},.${styles.kart}{opacity:1!important}.${styles.etiket}{transform:translate(-50%,-100%)!important}.${styles.satirMetin}{clip-path:none!important}.${styles.bant}{stroke-dashoffset:0!important}.${styles.metin}::before,.${styles.satirSoluk},.${styles.dugmeler}{display:none!important}`}</style>
      </noscript>
      <div className={styles.kare}>
        <div className={styles.metin}>
          <h1 className={styles.baslik}>
            İşe giden yol <span className={styles.isaret}><span className={styles.isaretYazi}>CV’nden</span></span> başlar.
          </h1>
          <p className={styles.alt}>
            ProofCV, CV’ni ilandaki şartlarla satır satır karşılaştırır. Karşıladığını işaretler, eksik kalanı sana sorar, başvurunu ilana göre hazırlar.
          </p>
          <div className={`${styles.eylem} flex flex-wrap items-center gap-x-6 gap-y-3`}>
            <Link href="/kayit" className={`${styles.anaDugme} parilti group inline-flex h-14 items-center gap-2 rounded-xl px-7 text-[17px] font-semibold hover:-translate-y-0.5 active:translate-y-0`}>
              Ücretsiz başla <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <a href="#adimlar" className={`${styles.ikinci} text-[15px] font-semibold underline-offset-4 hover:underline`}>
              Nasıl çalışır?
            </a>
          </div>
        </div>

        <GirisSahnesi
          key={tur}
          kol={kol}
          hazir={hazir}
          akiyor={akiyor}
          gorunur={gorunur}
          secili={hazir ? MESLEKLER[secili].id : null}
          onBitti={bitti}
          onSaat={saatDegisti}
          ustCizim={hazir && <path key={secili} d={YOL[MESLEKLER[secili].id]} pathLength={1} className={styles.isik} />}
          satir={
            <p className={styles.satir}>
              {!hazir && <span className={styles.satirSoluk}>{MESLEKLER[0].kisa}</span>}
              <span key={adim} data-satir-yazi className={styles.satirMetin} data-yeni={adim > 0 || undefined}>
                {MESLEKLER[secili].kisa}
              </span>
            </p>
          }
        >
          <div className={styles.etiketler} role="group" aria-label="Meslek seç, eşleşmeyi gör">
            {MESLEKLER.map((x, i) => (
              <button
                key={x.id}
                type="button"
                className={styles.etiket}
                aria-pressed={i === varan}
                tabIndex={hazir ? 0 : -1}
                data-boy={yukseklik(x.id).toFixed(2)}
                onClick={() => {
                  if (i !== secili) setAdim(adim + 1);
                  setSecili(i);
                  setVaran(i);
                  setAkiyor(false);
                }}
                style={{ left: `${(YER[x.id][0] / RW) * 100}%`, top: `calc(${(YER[x.id][1] / RH) * 100}% - 5px)`, "--s": i } as CSSProperties}
              >
                {x.ad}
              </button>
            ))}
          </div>
          <div className={styles.dugmeler}>
            {hazir ? (
              <>
                <div className={styles.saat}>
                  <button type="button" onClick={() => kol.current?.saatGit(0)} aria-label="Geceye çevir">
                    <Moon size={15} aria-hidden />
                  </button>
                  <input ref={surgu} type="range" min={0} max={100} defaultValue={gece ? 0 : 100} aria-label="Günün saati" aria-valuetext={gece ? "Gece" : "Gündüz"} onInput={(e) => kol.current?.saatYaz(Number(e.currentTarget.value) / 100)} />
                  <button type="button" onClick={() => kol.current?.saatGit(1)} aria-label="Gündüze çevir">
                    <Sun size={15} aria-hidden />
                  </button>
                </div>
                <button type="button" onClick={() => setAkiyor(!akiyor)} className={`${styles.yuvarlak} ${styles.dolu}`} aria-label={akiyor ? "Durdur" : "Oynat"}>
                  {akiyor ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
                </button>
                <button type="button" onClick={yenidenIzle} className={styles.yuvarlak} aria-label="Girişi yeniden izle">
                  <RotateCcw size={14} aria-hidden />
                </button>
              </>
            ) : (
              <button type="button" onClick={() => kol.current?.gec()} className={styles.gec}>
                Geç <FastForward size={13} aria-hidden />
              </button>
            )}
          </div>
        </GirisSahnesi>
        <div className={styles.kart}>
          <IlanKarti m={MESLEKLER[varan]} />
        </div>
      </div>
    </section>
  );
}
