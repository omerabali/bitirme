// Mahallenin insanları. Akşam CV'yi kuran ustalar, sabah işe yürüyenler ve iş yerlerinde çalışanlar aynı kuklalardır.
import { BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, Quaternion, Sphere, Vector2, Vector3, Vector4 } from "three";
import { canliMalzeme, derinlikMalzemesi } from "./malzeme";
import type { Parca } from "./maket";

export const KUKLALAR = ["ebe", "asci", "teknisyen", "ogretmen", "muhendis", "kuafor", "garson", "ciftci", "marangoz", "yazilimci", "kurye", "mezun"] as const;
export type KuklaAdi = (typeof KUKLALAR)[number];
export type Poz = "dur" | "tut" | "it" | "cek" | "kaldir" | "goster" | "boya" | "sevin" | "salla" | "cal" | "otur";

const EKLEMLER = ["g", "k0", "k1", "b0", "b1"];

/** Gövde, kollar ve bacakları tek ağda toplar; köşenin hangi ekleme bağlı olduğu `parca`da yazar */
export function kuklaGeometrisi(takim: Record<string, Parca>, ad: KuklaAdi) {
  const L = EKLEMLER.map((e) => takim[`${ad}_${e}`]);
  const n = L.reduce((t, p) => t + p.geo.attributes.position.count, 0);
  const konum = new Float32Array(n * 3);
  const yon = new Int8Array(n * 4);
  const renk = new Uint8Array(n * 4);
  const golge = new Float32Array(n);
  const parca = new Float32Array(n);
  const ucgen: number[] = [];
  let k = 0;
  L.forEach(({ geo, merkez, olcek }, e) => {
    const p = geo.attributes.position.array as Int16Array;
    const adet = geo.attributes.position.count;
    yon.set(geo.attributes.normal.array as Int8Array, k * 4);
    renk.set(geo.attributes.renk.array as Uint8Array, k * 4);
    for (let i = 0; i < adet; i++) {
      for (let j = 0; j < 3; j++) konum[(k + i) * 3 + j] = (p[i * 4 + j] / 32767) * olcek + merkez[j];
      golge[k + i] = p[i * 4 + 3] / 32767;
      parca[k + i] = e;
    }
    for (const u of geo.index!.array) ucgen.push(u + k);
    k += adet;
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(konum, 3));
  g.setAttribute("normal", new BufferAttribute(yon, 4, true));
  g.setAttribute("renk", new BufferAttribute(renk, 4, true));
  g.setAttribute("golge", new BufferAttribute(golge, 1));
  g.setAttribute("parca", new BufferAttribute(parca, 1));
  g.setIndex(ucgen);
  g.boundingSphere = new Sphere(new Vector3(0, 0.9, 0), 1.6);
  return g;
}

/** Kolların açısı: [sol ileri, sol yana, sağ ileri, sağ yana] */
function kollar(poz: Poz, t: number): [number, number, number, number] {
  const s = Math.sin;
  switch (poz) {
    case "tut":
      return [1.02, -0.14, 1.02, -0.14];
    case "it":
      return [1.42, -0.06, 1.42, -0.06];
    case "cek":
      return [1.95 + 0.45 * s(t * 4.4), 0, 1.95 - 0.45 * s(t * 4.4), 0];
    case "kaldir":
      return [2.8, 0.1, 2.8, 0.1];
    case "goster":
      return [0.06, 0.08, 1.78 + 0.05 * s(t * 1.7), 0.24];
    case "boya":
      return [0.55, 0.05, 1.72 + 0.3 * s(t * 5), 0.08];
    case "sevin":
      return [2.72 + 0.26 * s(t * 9), 0.42, 2.72 - 0.26 * s(t * 9), 0.42];
    case "salla":
      return [0.06, 0.08, 2.6, 0.3 + 0.36 * s(t * 6.5)];
    case "cal":
      return [0.95 + 0.12 * s(t * 5), -0.08, 0.95 - 0.12 * s(t * 5), -0.08];
    case "otur":
      return [0.55, 0, 0.55, 0];
    default:
      return [0.05 + 0.03 * s(t * 1.3), 0.08, 0.05 - 0.03 * s(t * 1.3), 0.08];
  }
}

export class Kukla {
  readonly grup = new Group();
  readonly ag: Mesh;
  private kol = new Vector4();
  private bacak = new Vector2();
  /** Herkes aynı anda kıpırdamasın */
  readonly faz: number;
  constructor(geo: BufferGeometry, faz = 0) {
    this.faz = faz;
    const uni = { uKol: { value: this.kol }, uBacak: { value: this.bacak } };
    this.ag = new Mesh(geo, canliMalzeme({ tur: "kukla", uni }));
    this.ag.userData.derinlik = derinlikMalzemesi("kukla", uni);
    this.ag.frustumCulled = false;
    this.ag.layers.enable(1);
    this.grup.add(this.ag);
  }
  /** a'dan b'ye (0…1) geçen duruş; `adim` yürüdüğü yol (metre), 0 ise ayakları yerde */
  durus(a: Poz, b: Poz, gecis: number, zaman: number, adim = 0, yurume = 0) {
    const t = zaman + this.faz * 1.7;
    const A = kollar(a, t);
    const B = kollar(b, t);
    const s = Math.sin(adim * 2.7);
    const kol = A.map((x, i) => x + (B[i] - x) * gecis);
    const serbest = yurume * (a === "it" || b === "it" ? 0 : 1);
    this.kol.set(kol[0] * (1 - serbest) - s * 0.6 * serbest, kol[1], kol[2] * (1 - serbest) + s * 0.6 * serbest, kol[3]);
    const otur = (a === "otur" ? 1 - gecis : 0) + (b === "otur" ? gecis : 0);
    this.bacak.set(otur * 1.5 + s * 0.68 * yurume, otur * 1.5 - s * 0.68 * yurume);
    const it = (a === "it" ? 1 - gecis : 0) + (b === "it" ? gecis : 0);
    const cek = (a === "cek" ? 1 - gecis : 0) + (b === "cek" ? gecis : 0);
    const sevin = (a === "sevin" ? 1 - gecis : 0) + (b === "sevin" ? gecis : 0);
    this.ag.rotation.x = it * 0.2 - cek * (0.16 + 0.05 * Math.sin(t * 4.4)) + 0.05 * yurume;
    this.ag.position.y = Math.abs(s) * 0.05 * yurume + sevin * Math.max(0, Math.sin(t * 6.1)) * 0.2 + (yurume ? 0 : 0.008 * Math.sin(t * 2.1));
  }
}

/** Kaldırımdaki kalabalık: tek çizimde birçok kukla */
export class Kalabalik {
  readonly ag: InstancedMesh;
  private m = new Matrix4();
  private q = new Quaternion();
  private p = new Vector3();
  private o = new Vector3();
  constructor(geo: BufferGeometry, adet: number, tohum: () => number) {
    const g = geo.clone();
    const adim = new Float32Array(adet * 2);
    for (let i = 0; i < adet; i++) adim.set([tohum() * 6.28, 0.85 + tohum() * 0.45], i * 2);
    g.setAttribute("adim", new InstancedBufferAttribute(adim, 2));
    this.ag = new InstancedMesh(g, canliMalzeme({ tur: "kalabalik" }), adet);
    this.ag.frustumCulled = false;
  }
  hiz = (i: number) => (this.ag.geometry.attributes.adim as InstancedBufferAttribute).getY(i);
  koy(i: number, x: number, y: number, z: number, yon: number, olcek = 1) {
    this.q.setFromAxisAngle(Y, yon);
    this.ag.setMatrixAt(i, this.m.compose(this.p.set(x, y, z), this.q, this.o.setScalar(olcek)));
    this.ag.instanceMatrix.needsUpdate = true;
  }
}
const Y = new Vector3(0, 1, 0);
