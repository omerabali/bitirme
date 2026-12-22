"use client";
// Açılışın ilk ekranı: CV'deki işaretli satır yola dönüşür, yol her meslekten iş yerine çıkar.
// Resimler Higgsfield ile üretildi (gorsel/README.md). Resmin üstündeki etiketler, satır ve kart gerçek HTML'dir.
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight, Check, Pause, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Avatar } from "@/components/kit";
import { EASE } from "@/components/motion";
import styles from "./acilis.module.css";
import { CV, MAHALLE, RH, RW, SAHNE_BOYU } from "./gorsel";
import { GirisSahnesi } from "./GirisSahnesi";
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
  const [asama, setAsama] = useState<"basla" | "hazir">("basla");
  const [tur, setTur] = useState(0); // "yeniden izle" sayacı
  const [yerlesti, setYerlesti] = useState(false);
  const [secili, setSecili] = useState(0); // CV satırı ve yoldaki ışık
  const [varan, setVaran] = useState(0); // ışığın ulaştığı iş yeri: etiket ve kart
  const [akiyor, setAkiyor] = useState(true);
  const gorunur = useInView(bolum, { amount: 0.25 });

  const bitti = useCallback(() => setAsama("hazir"), []);

  // Etiketler sırayla çıktıktan sonra gecikme kalkar; seçim anında yanıt verir
  useEffect(() => {
    if (asama !== "hazir") return;
    const t = setTimeout(() => setYerlesti(true), 1300);
    return () => clearTimeout(t);
  }, [asama]);

  // Meslekler sırayla gezilir; kullanıcı seçim yapınca, durdurunca ya da "hareketi azalt" açıksa gezilmez
  useEffect(() => {
    if (asama !== "hazir" || !akiyor || !gorunur || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (!document.hidden) setSecili((x) => (x + 1) % MESLEKLER.length);
    }, SURE);
    return () => clearInterval(t);
  }, [asama, akiyor, gorunur]);

  useEffect(() => {
    if (varan === secili) return;
    const t = setTimeout(() => setVaran(secili), VARIS_SURE);
    return () => clearTimeout(t);
  }, [secili, varan]);

  return (
    <section ref={bolum} className={styles.giris} data-asama={asama} data-yerlesti={yerlesti || undefined}>
      <div className={styles.kare}>
        <div className={styles.metin}>
          <h1 className={styles.baslik}>
            İşe giden yol <span className={styles.isaret}>CV’nden</span> başlar.
          </h1>
          <p className={styles.alt}>
            ProofCV, CV’ni ilandaki şartlarla satır satır karşılaştırır. Karşıladığını işaretler, eksik kalanı sana sorar, başvurunu ilana göre hazırlar.
          </p>
          <div className={`${styles.eylem} flex flex-wrap items-center gap-x-6 gap-y-3`}>
            <Link
              href="/kayit"
              className="parilti group inline-flex h-14 items-center gap-2 rounded-xl bg-petrol px-7 text-[17px] font-semibold text-white shadow-[0_16px_30px_-14px_rgba(31,78,95,.85)] transition hover:-translate-y-0.5 hover:bg-petrol-koyu active:translate-y-0"
            >
              Ücretsiz başla <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <a href="#adimlar" className="text-[15px] font-semibold text-petrol underline-offset-4 hover:underline">
              Nasıl çalışır?
            </a>
          </div>
        </div>

        <div className={styles.sahne} data-sahne>
          {/* İlk kare boş CV'dir; canlandırma bitince (ya da oynatılamazsa) mahalle resmi görünür */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...CV} sizes={SAHNE_BOYU} alt="" width={RW} height={RH} className={styles.resim} fetchPriority="high" />
          <GirisSahnesi key={tur} onBitti={bitti} secili={asama === "hazir" ? secili : null} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            {...MAHALLE}
            sizes={SAHNE_BOYU}
            alt="Bir CV sayfasındaki sarı işaretli satır yola dönüşüyor; yol klinik, fırın, oto servis, anaokulu, şantiye, ofis ve kuaför olan küçük bir mahalleye çıkıyor."
            width={RW}
            height={RH}
            className={`${styles.resim} ${styles.son}`}
          />
          <noscript>
            <style>{`.${styles.son}{opacity:1!important}`}</style>
          </noscript>

          <svg className={`${styles.cizim} ${styles.ustCizim}`} viewBox={`0 0 ${RW} ${RH}`} aria-hidden>
            <line x1="566" y1="1321" x2="1006" y2="1171" className={styles.bant} />
            {asama === "hazir" && <path key={`${tur}-${secili}`} d={YOL[MESLEKLER[secili].id]} pathLength={1} className={styles.isik} />}
          </svg>
          {asama === "hazir" && (
            <p className={styles.satir} aria-hidden>
              <span key={secili} className={styles.satirMetin}>{MESLEKLER[secili].kisa}</span>
            </p>
          )}

          <div className={styles.etiketler} role="group" aria-label="Meslek seç, eşleşmeyi gör">
            {MESLEKLER.map((x, i) => (
              <button
                key={x.id}
                type="button"
                className={styles.etiket}
                aria-pressed={i === varan}
                tabIndex={asama === "hazir" ? 0 : -1}
                onClick={() => {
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
            <button type="button" onClick={() => setAkiyor(!akiyor)} className="grid h-9 w-9 place-items-center rounded-full bg-murekkep text-white transition hover:bg-petrol" aria-label={akiyor ? "Durdur" : "Oynat"}>
              {akiyor ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => {
                setAsama("basla");
                setYerlesti(false);
                setSecili(0);
                setVaran(0);
                setAkiyor(true);
                setTur(tur + 1);
              }}
              className="grid h-9 w-9 place-items-center rounded-full border border-cizgi bg-yuzey text-murekkep transition hover:border-murekkep"
              aria-label="Girişi yeniden izle"
            >
              <RotateCcw size={14} aria-hidden />
            </button>
          </div>
        </div>
        <div className={styles.kart}>
          <IlanKarti m={MESLEKLER[varan]} />
        </div>
      </div>
    </section>
  );
}
