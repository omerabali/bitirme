// Mahallenin planı ve yollar. Birim metre: x sağ, y yukarı, z güney. Kamera hep kuzeye bakar.
import { BufferGeometry, DataTexture, Float32BufferAttribute, FloatType, NearestFilter, RedFormat } from "three";

export const sinir = (a: number, x: number, b: number) => Math.max(a, Math.min(b, x));
/** a ile b arasında yumuşak 0 → 1 */
export const yum = (a: number, b: number, x: number) => {
  const t = sinir(0, (x - a) / (b - a), 1);
  return t * t * (3 - 2 * t);
};
export const ara = (a: number, b: number, t: number) => a + (b - a) * t;
export const RAD = Math.PI / 180;

/** CV'nin kurulduğu meydan, caddenin kuzey ucunda */
export const MEYDAN = -113;
/** İş yerlerinin durduğu üç sıra ve ara sokaklar */
export const DURAK = [-4, -38, -72];
export const SOKAK = [102, 58, -21, -55, -90];
/** [x, sıra, dönüş]: ilk üçünde durulur */
export const ARSA: [number, number, number][] = [
  [-15.6, 0, 1.5],
  [15.8, 1, -1.5],
  [-15.6, 2, 1.2],
  [15.8, 0, -1.2],
  [-15.8, 1, 1.4],
  [15.8, 2, -1.4],
];

/** Caddenin hafif kıvrımı: z → x */
const EKSEN = [
  [160, 0],
  [22, 0],
  [2, 0.2],
  [-21, 1.6],
  [-55, -1.6],
  [-84, 0.4],
  [-98, 0],
];
export function eksen(z: number) {
  let i = 0;
  while (i < EKSEN.length - 2 && EKSEN[i + 1][0] > z) i++;
  const [a, p] = EKSEN[i];
  const [b, q] = EKSEN[i + 1];
  return p + (q - p) * yum(0, 1, (a - z) / (a - b));
}
/** Gölgelendiricinin caddeyi bilmesi için aynı eğri, doku olarak (z: -140 … 180) */
export function eksenDokusu() {
  const n = 640;
  const v = new Float32Array(n);
  for (let i = 0; i < n; i++) v[i] = eksen(-140 + (320 * (i + 0.5)) / n);
  const d = new DataTexture(v, n, 1, RedFormat, FloatType);
  d.minFilter = d.magFilter = NearestFilter;
  d.needsUpdate = true;
  return d;
}

export type Nokta = [number, number];

/** Noktalardan geçen yol: uzunluğa göre yer bulur, şerit çizer */
export class Egri {
  readonly nok: Nokta[];
  readonly uz: number[] = [0];
  readonly boy: number;
  constructor(noktalar: Nokta[]) {
    this.nok = noktalar.filter((p, i) => !i || Math.hypot(p[0] - noktalar[i - 1][0], p[1] - noktalar[i - 1][1]) > 1e-4);
    for (let i = 1; i < this.nok.length; i++) this.uz.push(this.uz[i - 1] + Math.hypot(this.nok[i][0] - this.nok[i - 1][0], this.nok[i][1] - this.nok[i - 1][1]));
    this.boy = this.uz[this.uz.length - 1];
  }
  /** Baştan d metre sonraki yer ve yön */
  yer(d: number): [number, number, number] {
    const { uz, nok } = this;
    const s = sinir(0, d, this.boy);
    let a = 1;
    let b = uz.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (uz[m] < s) a = m + 1;
      else b = m;
    }
    const t = (s - uz[a - 1]) / (uz[a] - uz[a - 1] || 1);
    const p = nok[a - 1];
    const q = nok[a];
    return [ara(p[0], q[0], t), ara(p[1], q[1], t), Math.atan2(q[0] - p[0], q[1] - p[1])];
  }
  /** Yolun üstünde w genişliğinde şerit. `yuzey` düzlemdeki noktayı uzaya taşır; uv.x yol boyunca, uv.y enine */
  serit(w: number | ((d: number) => number), yuzey: (x: number, v: number) => [number, number, number] = (x, z) => [x, 0, z]) {
    const V: number[] = [];
    const U: number[] = [];
    const I: number[] = [];
    this.nok.forEach((p, i) => {
      const e = this.nok[Math.max(0, i - 1)];
      const f = this.nok[Math.min(this.nok.length - 1, i + 1)];
      const l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1;
      const yari = (typeof w === "number" ? w : w(this.uz[i])) / 2;
      const nx = (-(f[1] - e[1]) / l) * yari;
      const nz = ((f[0] - e[0]) / l) * yari;
      V.push(...yuzey(p[0] + nx, p[1] + nz), ...yuzey(p[0] - nx, p[1] - nz));
      U.push(this.uz[i] / this.boy, 0, this.uz[i] / this.boy, 1);
      if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(V, 3));
    g.setAttribute("uv", new Float32BufferAttribute(U, 2));
    g.setIndex(I);
    return g;
  }
}

/** p → q → r köşesini R yarıçapıyla yuvarlar */
export function kose(p: Nokta, q: Nokta, r: Nokta, R: number): Nokta[] {
  const d1 = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const d2 = Math.hypot(r[0] - q[0], r[1] - q[1]);
  const k = Math.min(R, d1 * 0.49, d2 * 0.49);
  const A: Nokta = [ara(q[0], p[0], k / d1), ara(q[1], p[1], k / d1)];
  const B: Nokta = [ara(q[0], r[0], k / d2), ara(q[1], r[1], k / d2)];
  return Array.from({ length: 13 }, (_, i) => {
    const u = i / 12;
    const v = 1 - u;
    return [v * v * A[0] + 2 * v * u * q[0] + u * u * B[0], v * v * A[1] + 2 * v * u * q[1] + u * u * B[1]] as Nokta;
  });
}
/** Köşeleri yuvarlatılmış kırık çizgi */
export function kivrik(N: Nokta[], R: number): Nokta[] {
  const P: Nokta[] = [N[0]];
  for (let i = 1; i < N.length - 1; i++) P.push(...kose(N[i - 1], N[i], N[i + 1], R));
  return [...P, N[N.length - 1]];
}
/** Caddenin a'dan b'ye giden parçası */
export function cadde(a: number, b: number): Nokta[] {
  const P: Nokta[] = [];
  const y = Math.sign(b - a);
  for (let z = a; y * z < y * b; z += y) P.push([eksen(z), z]);
  return [...P, [eksen(b), b]];
}
