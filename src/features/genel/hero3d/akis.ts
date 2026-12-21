// Giriş filminin zaman akışı. t saniye; her fonksiyon yalnızca t'ye bağlı, böylece film ileri de geri de oynar
// ve Blender ışığı tarayıcıdakiyle birebir aynı karelerde hesaplanır.
import type { Durus, Kat } from "./kagit";

/** Film bu saniyede ana duruşa ulaşır */
export const SURE = 5;
/** Işık atlasında saniye başına kare */
export const KARE = 20;
/** Uçuşta soldan sağa dönüş için ek ışık kareleri */
export const DONUS_KARE = 25;

export const gecis = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export function katAt(t: number): Kat {
  return {
    kose: [gecis(1.85, 2.6, t), gecis(1.97, 2.72, t)],
    kenar: [gecis(2.42, 3.08, t), gecis(2.54, 3.2, t)],
    govde: gecis(2.98, 3.72, t),
    kanat: gecis(3.12, 3.92, t),
    dalga: 0.35 + 0.95 * (1 - gecis(0, 1.1, t)) - 0.35 * gecis(1.5, 2.1, t),
    evre: t * 2.3,
  };
}

/** Ana duruş: arkadan ve biraz yukarıdan, burun sağda ve uzakta (ufka doğru). */
const ANA = { x: 0, y: 0, z: 0, ex: -62, ey: -55, ez: 21, boy: 1.56 };
type Nokta = [t: number, x: number, y: number, z: number, ex: number, ey: number, ez: number, boy: number];
const YOL: Nokta[] = [
  [-0.4, 0.9, -3.7, -1.2, -48, 40, -14, 1.14],
  [0.95, 0.02, -0.16, 0, -4, 11, -2, 1.14],
  [1.75, 0, -0.1, 0, -7, 7, 0, 1.14],
  [2.65, -0.05, -0.08, 0, -26, 3, 3, 1.22],
  [3.3, -0.2, -0.06, 0, -44, -10, 9, 1.32],
  [3.85, -0.92, -0.7, 1.2, -66, -30, 8, 1.44],
  [4.4, -0.72, -0.52, 1.5, -67, -52, 4, 1.54],
  [SURE, ANA.x, ANA.y, ANA.z, ANA.ex, ANA.ey, ANA.ez, ANA.boy],
  [SURE + 0.8, ANA.x, ANA.y, ANA.z, ANA.ex, ANA.ey, ANA.ez, ANA.boy],
];
const DER = Math.PI / 180;

const nesne = (v: number[]): Durus => ({ x: v[0], y: v[1], z: v[2], ex: v[3] * DER, ey: v[4] * DER, ez: v[5] * DER, boy: v[6] });

/** Anahtar noktalar arasında yumuşak (Hermite) geçiş */
export function durusAt(t: number): Durus {
  if (t >= SURE) return nesne([ANA.x, ANA.y, ANA.z, ANA.ex, ANA.ey, ANA.ez, ANA.boy]);
  let i = 0;
  while (i < YOL.length - 2 && t > YOL[i + 1][0]) i++;
  const p0 = YOL[Math.max(0, i - 1)], p1 = YOL[i], p2 = YOL[i + 1], p3 = YOL[Math.min(YOL.length - 1, i + 2)];
  const h = p2[0] - p1[0], u = Math.max(0, (t - p1[0]) / h);
  const v = [];
  for (let k = 1; k < 8; k++) {
    const m1 = p2[0] === p0[0] ? 0 : ((p2[k] - p0[k]) / (p2[0] - p0[0])) * h;
    const m2 = p3[0] === p1[0] ? 0 : ((p3[k] - p1[k]) / (p3[0] - p1[0])) * h;
    const u2 = u * u, u3 = u2 * u;
    v.push((2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2);
  }
  return nesne(v);
}

/** Uçuşta yön: 1 = ana duruş (sağa), -1 = sola. Aradaki yatış, dönen uçağın kanadını içeri yatırır. */
export function yonAt(b: number): Durus {
  return nesne([0, 0, 0, ANA.ex - 5 * (1 - b * b), ANA.ey * b, ANA.ez * b, ANA.boy]);
}

/** CV'de işaretlenen satır: sayfa oranı olarak [sol, sağ, üst, alt] */
export const SATIRLAR = [
  [0.391, 0.915, 0.7605, 0.788],
  [0.391, 0.814, 0.7895, 0.8165],
] as const;
