// Kamera sayfanın başından sonuna tek çekimdir: meydandan caddeye geri çekilir, gece mahalleyi yukarıdan görür,
// sabah aynı yoldan meydana döner. 0 … 10 duraklar, aradaki kesirler yoldaki yeridir.
import type { PerspectiveCamera } from "three";
import { ARSA, DURAK, MEYDAN, RAD, sinir, yum } from "./yollar";

/** İlk durak: kameranın kâğıda uzaklığı (metre) ve görüş açısı. Başlığın yeri de buna göredir (acilis.module.css → .giris) */
const ILK = { uzaklik: 36.5, aci: 30 };

export type Ekran = {
  w: number;
  h: number;
  /** Telefon ve dik ekran: sahne sözün üstünde kalan yere sığar */
  dar: boolean;
  /** Tablet: başlık kâğıdın yanına sığmaz, solda toplanır */
  yigin?: boolean;
  /** Sahneye kalan yerin üstü ve altı, ekran boyuna oranla */
  ust: number;
  alan: number[];
};
/** [hedef x, y, z, yön°, eğim°, uzaklık, kayma x, kayma y, görüş açısı°, sis başı, sis sonu] */
type Kare = [number, number, number, number, number, number, number, number, number, number, number];

/** Durakta görünmesi gereken en ve boy (metre); dar ekranda uzaklığı bunlar belirler */
const SIGAN: [number, number][] = [[12.4, 16], [12.6, 14.6], [12.8, 14.6], [14.4, 14.6], [12, 14.4], [46, 74], [70, 60], [16.5, 14], [16.5, 14], [16.5, 14], [13.4, 16.5]];

function durak(i: number, s: Ekran): Kare {
  const { w, h, dar, yigin } = s;
  const oran = w / h;
  const k = dar ? 0 : 1;
  const genis = dar ? 1 : sinir(1, 1.7 / oran, 1.5);
  const isYeri = (n: number, a: number, e: number): Kare => {
    const [x, d] = ARSA[n];
    return [x - 0.2 * k, 0.6, DURAK[d] + 2.3, a, e, 39 * genis, 0.165 * k, -0.015 * k, 26, 56 * genis, 116 * genis];
  };
  const P: Kare = (
    [
      () => [0, 5.3, MEYDAN + 0.8, 0, 3.6, ILK.uzaklik * genis, yigin ? 0.17 : 0, 0, ILK.aci, 40, 150],
      () => [0, 5, MEYDAN + 0.8, -9, 4.2, 34.8 * genis, 0.17 * k, 0, 30, 40, 150],
      () => [0, 5.5, MEYDAN + 0.8, 7, 4.6, 34 * genis, 0.17 * k, 0, 30, 40, 150],
      () => [0, 5.3, MEYDAN + 0.8, -3, 4, 35.5 * genis, 0.17 * k, 0, 30, 40, 150],
      () => [0.4, 5.6, MEYDAN + 1.5, -25, 5.5, 32 * genis, 0.17 * k, 0, 32, 50, 210],
      () => [-1, 0, -47, 8, 33, 116 * genis, 0.1 * k, -0.01 * k, 36, 130, 320],
      () => [0, -0.4, 20.2, 0, 18.5, 105 * genis, 0.09 * k, 0, 45.6, 140, 330],
      () => isYeri(0, 21, 42),
      () => isYeri(1, -23, 41),
      () => isYeri(2, 25, 41),
      () => [0, 5.7, MEYDAN + 2, -13, 11, 38 * genis, 0.17 * k, -0.02 * k, 30, 90, 260],
    ] as (() => Kare)[]
  )[i]();
  if (dar) {
    const f = Math.max(0.2, s.alan[i] - s.ust);
    const t = 2 * Math.tan((P[8] * RAD) / 2);
    const uz = Math.max(SIGAN[i][1] / (t * f), SIGAN[i][0] / (t * oran));
    P[9] *= uz / P[5];
    P[10] *= uz / P[5];
    P[5] = uz;
    P[7] = (s.alan[i] + s.ust) / 2 - 0.5;
  }
  return P;
}
/** İki durağın arasında kameranın uğradığı yer; boşsa dümdüz geçer */
const ARA_KARE: Partial<Record<number, (u: number) => Kare>> = {
  4: (u) => [1, 2, -86, -6, 19, 52 * u, 0.06, 0, 34, 80, 260],
  5: (u) => [0, 0, -4, 5, 27, 104 * u, 0.05, 0, 42, 130, 330],
  6: (u) => [-1.5, 1, 24, 6, 26, 54 * u, 0.03, 0, 36, 84, 200],
  7: (u) => [0.8, 1, -18, -2, 33, 50 * u, 0.05, 0, 29, 70, 140],
  8: (u) => [-0.6, 1, -52, 2, 33, 50 * u, 0.05, 0, 29, 70, 140],
  9: (u) => [0, 2, -90, 4, 24, 52 * u, 0.06, 0, 30, 80, 200],
};

/** Kamerayı `k` konumuna koyar; sis aralığını geri verir */
export function kameraKur(K: PerspectiveCamera, k: number, s: Ekran, mx: number, my: number): [number, number] {
  const i = Math.min(9, Math.max(0, Math.floor(k)));
  const e = yum(0, 1, k - i);
  const A = durak(i, s);
  const B = durak(i + 1, s);
  const orta = ARA_KARE[i]?.(s.dar ? 1.3 : 1);
  const c = A.map((a, n) => {
    if (!orta) return a + (B[n] - a) * e;
    const m = 2 * orta[n] - (a + B[n]) / 2;
    return (1 - e) * (1 - e) * a + 2 * (1 - e) * e * m + e * e * B[n];
  });
  const [hx, hy, hz, , , uz, kx, ky, , s1, s2] = c;
  const a = (c[3] + mx * 4) * RAD;
  const g = (c[4] - my * 2) * RAD;
  let fov = c[8];
  // çok geniş ekranda yatay açı 16:9'daki kadar kalsın
  const genislik = 16 / 9 / (s.w / s.h);
  if (genislik < 1) fov += ((2 * Math.atan(Math.tan((fov * RAD) / 2) * genislik)) / RAD - fov) * 0.45;
  K.position.set(hx + Math.sin(a) * Math.cos(g) * uz, Math.max(0.6, hy + Math.sin(g) * uz), hz + Math.cos(a) * Math.cos(g) * uz);
  K.lookAt(hx, hy, hz);
  K.fov = fov;
  K.aspect = s.w / s.h;
  K.near = 3;
  K.far = 520;
  K.setViewOffset(s.w, s.h, -kx * s.w, -ky * s.h, s.w, s.h);
  K.updateProjectionMatrix();
  K.updateMatrixWorld();
  K.matrixWorldInverse.copy(K.matrixWorld).invert();
  return [s1, s2];
}
