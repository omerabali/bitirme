// Mahalle: zemin, cadde, evler, ağaçlar, arabalar ve kaldırımdakiler. Yerleşim tohumludur, her açılışta aynı çıkar.
import { CircleGeometry, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, type BufferGeometry, type Material, type Scene, type ShaderMaterial, type Texture } from "three";
import { cizgiMalzemesi, evMalzemesi, gokMalzemesi, lekeMalzemesi, parlamaMalzemesi, renkliMalzeme, zeminMalzemesi } from "./malzeme";
import { renkle, tuvalDokusu, type Parca } from "./maket";
import { Kalabalik, kuklaGeometrisi, KUKLALAR } from "./kukla";
import { cadde, DURAK, Egri, eksen, MEYDAN, SOKAK } from "./yollar";

export const yatay = (en: number, boy: number) => new PlaneGeometry(en, boy).rotateX(-Math.PI / 2);
const M = new Matrix4();
const Q = new Quaternion();
const P = new Vector3();
const O = new Vector3();
const YUKARI = new Vector3(0, 1, 0);

/** Aynı modelden çok sayıda; her kopya [x, z, dönüş, ölçek]. Kuzeyden güneye dizilir ki kameranın arkasında kalanlar hiç çizilmesin */
export type Kopya = [number, number, number?, number?];
export function dizi(parca: Parca, malzeme: Material, kopyalar: Kopya[]) {
  const yerler = [...kopyalar].sort((a, b) => a[1] - b[1]);
  const I = new InstancedMesh(parca.geo, malzeme, Math.max(1, yerler.length));
  I.userData.zler = yerler.map((y) => y[1]);
  I.frustumCulled = false;
  yerler.forEach(([x, z, r = 0, o = 1], i) => {
    Q.setFromAxisAngle(YUKARI, r);
    P.set(...parca.merkez).multiplyScalar(o).applyQuaternion(Q);
    I.setMatrixAt(i, M.compose(P.add(O.set(x, 0, z)), Q, O.setScalar(parca.olcek * o)));
  });
  return I;
}
/** Tek model: merkezi ve ölçeği dosyadan gelir; px, pz menteşenin yeri */
export function ag(p: Parca, m: Material, px = 0, pz = 0) {
  const o = new Mesh(p.geo, m);
  o.scale.setScalar(p.olcek);
  o.position.set(p.merkez[0] - px, p.merkez[1], p.merkez[2] - pz);
  o.frustumCulled = false;
  return o;
}

/** Yerdeki yumuşak lekeler: ağaç, araba ve insanların altında */
export class Lekeler {
  readonly ag: InstancedMesh;
  constructor(adet: number, guc = 0.85) {
    const doku = tuvalDokusu(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.45, "#777");
      g.addColorStop(1, "#000");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
    this.ag = new InstancedMesh(yatay(1, 1), lekeMalzemesi(doku, true, guc), adet);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 3;
  }
  koy(i: number, x: number, z: number, en: number, boy = en, y = 0.03) {
    this.ag.setMatrixAt(i, M.compose(P.set(x, y, z), Q.identity(), O.set(en, 1, boy)));
    this.ag.instanceMatrix.needsUpdate = true;
  }
}

export type SokakVarlik = { esya: Record<string, Parca>; evler: Record<string, Parca>; takim: Record<string, Parca>; evDoku: Texture[]; evGolge: Texture[] };

/** Evlerin pencere düzeni: [pencere aralığı x, sıra başı, aralık z, sıra başı] */
const PENCERE: [number, number, number, number][] = [
  [3, 1.5, 3.33, 1.5],
  [2.62, 2, 4.25, 1],
  [2.75, 2, 2.75, 2],
  [2.83, 1.5, 3, 1.5],
  [3, 1.5, 3, 2.5],
  [2.6, 2.5, 4, 1],
];
/** Ara sokakların arasındaki ev adaları: [güney ucu, kuzey ucu] */
const ADA = [[150, 108], [96, 64], [52, 12], [11, -15], [-27, -49], [-60, -85], [-95, -131], [-135, -171], [-175, -205]];

export function sokakKur(sahne: Scene, v: SokakVarlik) {
  const koy = (g: BufferGeometry, m: Material, sira = 0, x = 0, y = 0, z = 0) => {
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    o.frustumCulled = false;
    o.renderOrder = sira;
    sahne.add(o);
    return o;
  };

  // zemin, kaldırımlar, asfalt
  koy(yatay(900, 900), zeminMalzemesi("#e0e7ed"), 0, 0, -0.09, -60);
  const kaldirim = zeminMalzemesi("#f3f6f8");
  const asfalt = zeminMalzemesi("#d2dbe2");
  koy(new Egri(cadde(160, MEYDAN + 13.5)).serit(12.6), kaldirim, 0, 0, -0.06);
  for (const z of SOKAK) koy(yatay(260, 10.4), kaldirim, 0, 0, -0.06, z);
  koy(new CircleGeometry(20.5, 96).rotateX(-Math.PI / 2), zeminMalzemesi("#e3eaef"), 0, 0, -0.058, MEYDAN);
  koy(new Egri(cadde(160, MEYDAN + 19)).serit(8), asfalt, 0, 0, -0.04);
  for (const z of SOKAK) koy(yatay(260, 6.6), asfalt, 0, 0, -0.04, z);
  const gecit: [number, number, number, number][] = [];
  for (const z of SOKAK)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) gecit.push([eksen(z) - 3.35 + i * 1.12, z + s * 5.4, 0.56, 2.1]);
      for (let i = 0; i < 6; i++) gecit.push([eksen(z) + s * 5.9, z - 2.7 + i * 1.08, 1.9, 0.54]);
    }
  const G = new InstancedMesh(yatay(1, 1), zeminMalzemesi("#fbfcfe", 0, true), gecit.length);
  gecit.forEach(([x, z, a, b], i) => G.setMatrixAt(i, M.compose(P.set(x, -0.02, z), Q.identity(), O.set(a, 1, b))));
  G.frustumCulled = false;
  sahne.add(G);

  // caddenin ortasındaki sarı çizgi ve geceki parıltısı
  const orta = new Egri(cadde(168, MEYDAN + 14.7));
  koy(orta.serit(0.95), cizgiMalzemesi("cadde"), 1, 0, 0.012);
  koy(orta.serit(9.5), parlamaMalzemesi("cadde", 0.6), 6, 0, 0.05);

  const gok = koy(new PlaneGeometry(1500, 260), gokMalzemesi(), -1, 0, 129, -330);

  // evler
  let tohum = 11;
  const rs = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  const ev: [number, number, number][][] = [[], [], [], [], [], []];
  const agac: [Kopya[], Kopya[]] = [[], []];
  const bos = (x: number, z: number) => Math.hypot(x, z - MEYDAN) < 27 || DURAK.some((d) => Math.abs(z - d) < 15 && Math.abs(x) < 42);
  let son = -1;
  for (const [a, b] of ADA) {
    const n = Math.floor((a - b) / 15.5);
    const h = (a - b) / n;
    for (let r = 0; r < n; r++)
      for (const s of [-1, 1])
        for (let c = 0; c < 8; c++) {
          const z = a - h * (r + 0.5) + (rs() - 0.5) * 1.4;
          const x = s * (12.9 + c * 15.4 + (rs() - 0.5) * 1.2);
          if (Math.abs(x) > 124 || bos(x, z)) continue;
          if (x < 0 && x > -20 && z > 12 && z < 33) {
            agac[0].push([x - 4.2, z + 5.2, 1, 1.05], [x + 3.4, z + 1.2, 3, 0.82], [x - 5.6, z - 5.4, 5, 0.9]);
            agac[1].push([x - 1.2, z - 1.4, 0, 1.1], [x + 2.6, z + 7.6, 2, 0.95]);
            continue;
          }
          if (rs() < 0.1 && c) {
            agac[0].push([x - 3, z + 2, rs(), 1.1]);
            agac[1].push([x + 3, z - 2, rs(), 1.2]);
            continue;
          }
          let t = Math.floor(rs() * 6);
          if (t === son) t = (t + 1) % 6;
          if (t === 4 && h < 16.5) t = 0;
          son = t;
          ev[t].push([x, z, 0.94 + rs() * 0.1]);
        }
  }
  // iş yerlerinin yanı boş kalmaz: her birinin bahçesine komşu bir ev bakar
  DURAK.forEach((d, i) => [-1, 1].forEach((y, j) => ev[[3, 0, 2, 5, 1, 0][i * 2 + j]].push([y * 32.4, d - 2.6, 0.98])));
  ev.forEach((L, t) => {
    L.sort((a, b) => a[1] - b[1]);
    const p = v.evler[`ev${t}`];
    sahne.add(dizi(p, evMalzemesi(v.evDoku[t], p.olcek, p.merkez, PENCERE[t]), L.map(([x, z, o]) => [x, z, 0, o])));
    const g = new InstancedMesh(yatay(28, 28), lekeMalzemesi(v.evGolge[t], true), Math.max(1, L.length));
    L.forEach(([x, z, o], i) => g.setMatrixAt(i, M.compose(P.set(x + 3 * o, 0.012 + i * 0.0004, z - 3 * o), Q.identity(), O.set(o, 1, o))));
    g.frustumCulled = false;
    g.renderOrder = 2;
    g.userData.zler = L.map((e) => e[1]);
    sahne.add(g);
  });

  // ağaçlar, lambalar, park etmiş arabalar
  for (let z = 128; z > -92; z -= 8.4)
    for (const s of [-1, 1]) {
      const y = z + (s > 0 ? 3.6 : 0);
      if (SOKAK.some((a) => Math.abs(a - y) < 7) || DURAK.some((d) => Math.abs(y - d - 6.4) < 3)) continue;
      agac[rs() > 0.45 ? 0 : 1].push([eksen(y) + s * 5.35, y, rs() * 6, 0.62 + rs() * 0.16]);
    }
  for (const d of DURAK)
    for (const s of [-1, 1]) {
      agac[0].push([s * 24.2, d + 6.6, 1, 0.95], [s * 30.4, d + 8.8, 2, 1.05], [s * 24, d - 7.8, 0, 0.9]);
      agac[1].push([s * 8.2, d - 7.5, 0, 0.8], [s * 36.4, d + 8.2, 1, 1.05], [s * 16.5, d - 9.2, 0, 0.8]);
    }
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 6.283 + 0.2;
    if (Math.abs(Math.sin(a)) > 0.35 || Math.cos(a) > 0) agac[i % 3 ? 0 : 1].push([Math.sin(a) * 23.2, MEYDAN - Math.cos(a) * 23.2, i, 0.9 + rs() * 0.3]);
  }
  // ağaçlar adaçayı yeşili: arduvaz gölgede maviye kaçmaz
  for (const a of [v.esya.agac0, v.esya.agac1]) renkle(a, (r, g, b) => (b > r + 0.03 ? [r * 1.16 + 0.03, g * 0.98, b * 0.74] : [r, g, b]));
  const renkli = renkliMalzeme(true);
  sahne.add(dizi(v.esya.agac0, renkli, agac[0]), dizi(v.esya.agac1, renkli, agac[1]));
  const lamba: Kopya[] = [];
  for (let z = 124; z > -92; z -= 17) for (const s of [-1, 1]) if (!SOKAK.some((a) => Math.abs(a - z) < 5)) lamba.push([eksen(z) + s * 4.6, z + s * 2, s > 0 ? Math.PI : 0]);
  sahne.add(dizi(v.esya.lamba, renkli, lamba));
  const araba: [Kopya[], Kopya[]] = [[], []];
  const arabaLeke: [number, number, number, number][] = [];
  for (let z = 126; z > -90; z -= 6.4)
    for (const s of [-1, 1]) {
      if (SOKAK.some((a) => Math.abs(a - z) < 9.5) || rs() < 0.42 || DURAK.some((d) => Math.abs(z - d - 5) < 6)) continue;
      const x = eksen(z) + s * 2.95;
      araba[rs() < 0.66 ? 0 : 1].push([x, z, (s * Math.PI) / 2, 0.82]);
      arabaLeke.push([x + 0.3, z - 0.2, 2.3, 4.6]);
    }
  sahne.add(dizi(v.esya.araba0, renkli, araba[0]), dizi(v.esya.araba2, renkli, araba[1]));

  // kaldırımdakiler: aynı on iki kukla
  const YAYA = 24;
  const yaya = Array.from({ length: YAYA }, (_, i) => ({ x: (rs() > 0.5 ? 1 : -1) * (5 + rs() * 0.9), z: 110 - i * 8.6, yon: rs() > 0.5 ? 1 : -1, hiz: 0.8 + rs() * 0.5 }));
  const TUR = KUKLALAR.filter((a) => !["ciftci", "asci", "mezun"].includes(a));
  const kalabalik = TUR.map((ad, t) => new Kalabalik(kuklaGeometrisi(v.takim, ad), yaya.filter((_, i) => i % TUR.length === t).length, rs));
  kalabalik.forEach((k) => sahne.add(k.ag));
  const lekeYeri = [...agac[0], ...agac[1]].map(([x, z, , o = 1]) => [x + 0.5 * o, z - 0.45 * o, 2.5 * o, 2.5 * o] as [number, number, number, number]).concat(arabaLeke);
  const leke = new Lekeler(lekeYeri.length + YAYA);
  lekeYeri.forEach(([x, z, a, b], i) => leke.koy(i, x, z, a, b));
  sahne.add(leke.ag);

  const kirpilan = sahne.children.filter((o): o is InstancedMesh => o instanceof InstancedMesh && !!o.userData.zler);

  return {
    gok: gok.material as ShaderMaterial,
    /** `gorun`: gece sokaklar boşalır; `kameraZ`: kamera hep kuzeye bakar, arkasındakiler çizilmez */
    guncelle(zaman: number, gorun: boolean, kameraZ: number) {
      kirpilan.forEach((o) => {
        const L = o.userData.zler as number[];
        let n = L.length;
        while (n && L[n - 1] > kameraZ + 14) n--;
        o.count = n;
      });
      kalabalik.forEach((k) => (k.ag.visible = gorun));
      yaya.forEach((y, i) => {
        const z = ((((y.z - 118 - y.yon * zaman * y.hiz) % 207) + 207) % 207) - 89;
        const x = eksen(z) + y.x;
        const k = kalabalik[i % TUR.length];
        if (gorun) k.koy(Math.floor(i / TUR.length), x, 0, z, y.yon > 0 ? Math.PI : 0, 1.06);
        leke.koy(lekeYeri.length + i, x + 0.2, z - 0.15, gorun ? 1.1 : 0.001, gorun ? 0.8 : 0.001);
      });
    },
  };
}
