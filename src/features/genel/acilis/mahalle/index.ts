// Sahnenin tamamı. `ciz` her karede konumla çağrılır; ışık, çizgi, ustalar, yolcular ve kamera ondan hesaplanır.
import { DepthTexture, LinearSRGBColorSpace, Matrix4, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, Scene, UnsignedIntType, Vector3, WebGLRenderer, WebGLRenderTarget, type Material, type Object3D } from "three";
import { GUNES, ORTAK, saatiKur, SAATLER, type Saat } from "./isik";
import { GOLGE } from "./malzeme";
import { dokuOku, paketOku } from "./maket";
import { Kukla, kuklaGeometrisi } from "./kukla";
import { Lekeler, sokakKur } from "./sokak";
import { IS_YERLERI, ISCI, IsYerleri, type IsYeriAdi, type IsYeriVarlik } from "./isyeri";
import { Meydan } from "./meydan";
import type { CvBilgisi } from "./kagit";
import { kameraKur, type Ekran } from "./kamera";
import { yazitipiBekle } from "./yazitipi";
import { cadde, Egri, eksen, eksenDokusu, MEYDAN, sinir, yum } from "./yollar";

export type { IsYeriAdi } from "./isyeri";
export type { Ekran } from "./kamera";
export type Kare = {
  /** 0 … 10: durak numarası, yoldayken kesirli */
  k: number;
  dt: number;
  mx?: number;
  my?: number;
  /** Hareketi azaltılmış görünüm: geçişler beklemeden oturur */
  hemen?: boolean;
  ekran: Ekran;
};

/**
 * Günün akışı: [başladığı konum, bittiği konum, hangi saatten, hangi saate, nasıl].
 * yavas: her yer birlikte döner; batim: gölge yerden çatılara tırmanır; dogum: ışık ufuktan bize gelir.
 */
const { aksam, alaca, gece, safak, sabah } = SAATLER;
const GUN: [number, number, Saat, Saat, "yavas" | "batim" | "dogum"][] = [
  [0.8, 3, aksam, alaca, "yavas"],
  [3.12, 3.94, alaca, gece, "batim"],
  [5.06, 5.62, gece, safak, "dogum"],
  [5.62, 6.9, safak, sabah, "dogum"],
];

/** Yolcuların duraklardaki yeri (z); sırası gelen kapısına sapar */
const DURUS = [70, 9, -26, -60, MEYDAN + 12];

type Secenek = {
  /** Modellerin adresi ve uzantısı */
  kok: string;
  uzanti: string;
  cv: CvBilgisi;
  /** İş yerlerinin mahalledeki sırası; sabah ilk üçünde durulur */
  sira: IsYeriAdi[];
};

export async function mahalleKur(tual: HTMLCanvasElement, { kok, uzanti, cv, sira }: Secenek) {
  const R = new WebGLRenderer({ canvas: tual, antialias: true, powerPreference: "high-performance" });
  R.outputColorSpace = LinearSRGBColorSpace;
  const paket = (ad: string) => paketOku(`${kok}${ad}${uzanti}`);
  const doku = (ad: string) => dokuOku(`${kok}${ad}.webp`);
  const evNo = [0, 1, 2, 3, 4, 5];
  const [esya, evler, takim, iskele, portre, evDoku, evGolge] = await Promise.all([
    paket("esya"),
    paket("evler"),
    paket("takim"),
    paket("iskele"),
    doku("portre"),
    Promise.all(evNo.map((i) => doku(`ev${i}`))),
    Promise.all(evNo.map((i) => doku(`ev${i}_golge`))),
    yazitipiBekle(),
  ]);

  const sahne = new Scene();
  const K = new PerspectiveCamera(30, 1, 3, 900);
  ORTAK.uYol.value = eksenDokusu();

  // güneşten bakan derinlik kamerası, yalnızca meydanı görür
  const BOY = 2048;
  const hedef = new WebGLRenderTarget(BOY, BOY, { minFilter: NearestFilter, magFilter: NearestFilter });
  hedef.depthTexture = new DepthTexture(BOY, BOY, UnsignedIntType);
  hedef.depthTexture.minFilter = hedef.depthTexture.magFilter = NearestFilter;
  const gunes = new OrthographicCamera(-17, 17, 17, -13, 1, 70);
  gunes.position.set(0, 4, MEYDAN + 3).addScaledVector(GUNES, 34);
  gunes.lookAt(0, 4, MEYDAN + 3);
  gunes.layers.set(1);
  gunes.updateMatrixWorld();
  GOLGE.doku.value = hedef.depthTexture;
  GOLGE.matris.value = new Matrix4().multiplyMatrices(gunes.projectionMatrix, gunes.matrixWorldInverse);

  const sokak = sokakKur(sahne, { esya, evler, takim, evDoku, evGolge });
  const isyeri = new IsYerleri(sahne);
  const meydan = new Meydan(sahne, takim, iskele, portre);
  meydan.kagit.yaz(cv);

  // sabahın yolcuları: üçü kapısına sapar, sonuncusu (ziyaretçi) meydana varır
  const lekeler = new Lekeler(4);
  sahne.add(lekeler.ag);
  const meydanYolu = new Egri([...cadde(118, MEYDAN + 12.4), [-1.5, MEYDAN + 10.2]]);
  const kadro = new Map([...IS_YERLERI.map((id) => ISCI[id]), "mezun" as const].map((ad, i) => [ad, new Kukla(kuklaGeometrisi(takim, ad), i * 1.1)]));
  kadro.forEach((y) => sahne.add(y.grup));
  let yolcu: Kukla[] = [];
  const yolcuKur = () => {
    kadro.forEach((y) => (y.grup.visible = false));
    yolcu = [...isyeri.sira.slice(0, 3).map((id) => ISCI[id]), "mezun" as const].map((ad) => kadro.get(ad)!);
  };
  isyeri.sec(sira);
  yolcuKur();

  const golgeli: Mesh[] = [];
  const golgeTopla = () => {
    golgeli.length = 0;
    sahne.traverse((o: Object3D) => {
      if (o instanceof Mesh && o.userData.derinlik) golgeli.push(o);
    });
  };
  golgeTopla();

  // iş yerleri gecenin ortasında gerekir; sahne onları beklemeden açılır
  const isler = Promise.all(
    IS_YERLERI.map(async (id): Promise<[IsYeriAdi, IsYeriVarlik]> => {
      const [parca, d, golge, cati] = await Promise.all([paket(id), doku(id), doku(`${id}_golge`), id === "santiye" ? null : doku(`${id}_cati`)]);
      return [id, { parca, doku: d, golge, cati }];
    }),
  ).then((L) => {
    isyeri.ekle(Object.fromEntries(L) as Record<IsYeriAdi, IsYeriVarlik>, takim);
    return R.compileAsync(sahne, K);
  });

  let zaman = 0;
  let boyut = "";
  let nokta = 1.75;

  function isikKur(k: number, sis: [number, number]) {
    const [bas, son, a, b, gecis] = GUN.findLast((g) => k >= g[0]) ?? GUN[0];
    const p = sinir(0, (k - bas) / (son - bas), 1);
    if (gecis === "yavas") saatiKur(a, b, { esik: 2 * p - 1, y: 0, z: 0, yumusak: 1 }, [0, 0, 0]);
    else if (gecis === "batim") saatiKur(a, b, { esik: -8 + 52 * p, y: 1, z: 0, yumusak: 8 + 5 * p }, [0, 0, 0]);
    else saatiKur(a, b, { esik: -430 + 760 * p, y: -2.4, z: 1, yumusak: 110 }, [0.16, 0.07, 0.02]);
    ORTAK.uSis.value.set(...sis);
  }

  function cizgiKur(k: number) {
    // gece çizgi kâğıttan caddeye iner ve bize doğru gelir; sabah aynı yer boyalı yol olur
    const inis = k < 3.4 ? 0 : k < 8.6 ? yum(3.5, 3.96, k) : 1;
    const bas = MEYDAN + 14.7;
    const uc = k < 3.9 ? -1e3 : k < 5 ? bas + (26 - bas) * (0.16 * yum(3.9, 4, k) + 0.84 * yum(4, 4.95, k)) : k < 5.9 ? 26 + 150 * yum(5, 5.9, k) : 1e3;
    ORTAK.uHat.value.set(uc, 1);
    return { inis, uc };
  }

  function ciz({ k, dt, mx = 0, my = 0, hemen = false, ekran }: Kare) {
    zaman += dt;
    const b = `${ekran.w}x${ekran.h}x${nokta}`;
    if (b !== boyut) {
      boyut = b;
      R.setPixelRatio(Math.min(window.devicePixelRatio || 1, nokta));
      R.setSize(ekran.w, ekran.h, false);
    }
    // ilk ve son karede sayfa sahneyle hizalıdır, kamera fareyle oynamaz
    const serbest = yum(0, 0.4, k) * (1 - yum(9.5, 9.95, k));
    const sis = kameraKur(K, k, ekran, mx * serbest, my * serbest);
    isikKur(k, sis);
    const { inis, uc } = cizgiKur(k);
    ORTAK.uGoz.value.copy(K.position);
    ORTAK.uZaman.value = zaman;

    const sabahOldu = k > 5.6;
    const satir = yum(3.44, 3.82, k) * (1 - yum(5.3, 5.8, k));
    ORTAK.uSatirI.value = satir;
    const { x, y, yari } = meydan.kagit.sari;
    ORTAK.uSatir.value.set(x, y, MEYDAN + 0.2, yari);
    const meydanda = k < 4.6 || k > 9;
    meydan.guncelle(Math.min(k, 4), hemen ? 9 : dt, zaman, sabahOldu, satir, inis);
    ORTAK.uLamba.value = yum(2.1, 2.9, k) * (1 - yum(3.36, 3.72, k));
    meydan.grup.visible = true;

    const dal = isyeri.sira.map((_, n) => (sabahOldu ? 1 : yum(isyeri.ayrim[n] - 3, isyeri.ayrim[n] + 13, uc)));
    const acik = [0, 1, 2].map((n) => 1 - yum(0.1, 0.42, Math.abs(k - n - 7)));
    isyeri.guncelle(zaman, dt, hemen, acik, dal, dal.map((d) => yum(0.75, 1, d) * (1 - yum(5.4, 5.9, k))), k > 6.4 && k < 9.7);
    sokak.guncelle(zaman, k > 5.35, K.position.z);

    const n = sinir(0, k - 6, 4);
    const i = Math.min(3, Math.floor(n));
    yolcu.forEach((yol, j) => {
      const yer = j < 3 ? isyeri.yol[j] : meydanYolu;
      const varis = j < 3 ? j + 1 : 4;
      const metre = (d: number) => (d >= varis ? yer.boy : 118 - DURUS[d] - j * 2.6 - 0.6);
      const u = n - i;
      const d = n >= varis ? yer.boy : metre(i) + (metre(i + 1) - metre(i)) * u;
      const [px, pz, yon] = yer.yer(d);
      const gir = j < 3 ? yum(varis + 0.12, varis + 0.32, n) : 0;
      const yurur = n < varis ? sinir(0, Math.min(u, 1 - u) * 14, 1) : gir > 0 && gir < 1 ? 1 : 0;
      yol.grup.visible = k > 5.5 && (j > 2 ? true : n < varis + 0.36);
      yol.grup.position.set(px + Math.sin(yon) * gir * 1.7, 0.02 + gir * 0.08, pz + Math.cos(yon) * gir * 1.7);
      const don = j < 3 ? yum(varis - 0.06, varis, n) * (1 - yum(varis + 0.06, varis + 0.14, n)) : 0;
      yol.grup.rotation.y = yon + don * Math.PI * 0.92;
      yol.grup.scale.setScalar(1.1);
      yol.durus("dur", "salla", don, zaman, d + gir * 1.7, yurur);
      const leke = yol.grup.visible && !(j === 3 && k > 9.6) ? 1 : 0.0001;
      lekeler.koy(j, px + 0.2, pz - 0.15, 1.35 * leke, 1 * leke);
    });

    if (meydanda) {
      golgeli.forEach((o) => {
        o.userData.mat = o.material;
        o.material = o.userData.derinlik as Material;
      });
      R.setRenderTarget(hedef);
      R.clear();
      R.render(sahne, gunes);
      R.setRenderTarget(null);
      golgeli.forEach((o) => (o.material = o.userData.mat as Material));
    }
    R.render(sahne, K);
  }

  const v = new Vector3();
  /** Uzaydaki noktanın ekrandaki yeri */
  const ekranda = (p: [number, number, number], s: Ekran): [number, number] => {
    v.set(...p).project(K);
    return [((v.x + 1) / 2) * s.w, ((1 - v.y) / 2) * s.h];
  };

  await R.compileAsync(sahne, K);

  return {
    ciz,
    /** İş yerleri de yerleşince biter */
    isler,
    /** Kâğıttaki CV'yi başka birininkine çevirir */
    cevir: (cv: CvBilgisi) => meydan.kagit.cevir(cv),
    /** İş yerlerinin mahalledeki sırası */
    sec(sira: IsYeriAdi[]) {
      isyeri.sec(sira);
      yolcuKur();
    },
    /** Sabahki boş kâğıda ziyaretçinin adı */
    ad: (m: string) => meydan.kagit.adYaz(m),
    /** n'inci iş yerinin çatısı, soruyu soran usta */
    igne: (n: number, s: Ekran) => ekranda(isyeri.tepe(n), s),
    soran: (s: Ekran) => {
      const p = meydan.soran.grup.position;
      return ekranda([p.x + 0.2, p.y + 1.75, p.z + MEYDAN], s);
    },
    /** Yolun son karede ekranın altından çıktığı yer: [orta x, genişlik, eğim] piksel */
    cikis(s: Ekran): [number, number, number] {
      const eski = K.clone();
      kameraKur(K, 10, s, 0, 0);
      let sonuc: [number, number, number] = [s.w * 0.8, 40, 0];
      let once: [number, number] = [0, 0];
      for (let z = MEYDAN + 6; z < MEYDAN + 40; z += 0.1) {
        const [x, y] = ekranda([eksen(z), 0.01, z], s);
        if (y >= s.h) {
          const egim = (x - once[0]) / (y - once[1]);
          sonuc = [x - (y - s.h) * egim, ekranda([eksen(z) + 0.475, 0.01, z], s)[0] - ekranda([eksen(z) - 0.475, 0.01, z], s)[0], egim];
          break;
        }
        once = [x, y];
      }
      K.copy(eski);
      return sonuc;
    },
    /** Ekran kartı yetişmiyorsa daha az nokta çizilir */
    kalite(x: number) {
      nokta = x;
    },
    kapat() {
      hedef.dispose();
      R.dispose();
      R.forceContextLoss();
    },
  };
}
export type Mahalle = Awaited<ReturnType<typeof mahalleKur>>;
