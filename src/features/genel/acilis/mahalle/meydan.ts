// Meydan: kâğıt, iskele, ustalar ve CV'nin sahibi. Hepsinin nerede olduğu yalnızca `t`ye (kaydırmanın yerine) bağlıdır;
// sayfa geri kaydırılınca kurulum da geri sarar.
import { BoxGeometry, BufferAttribute, CylinderGeometry, Group, Mesh, PlaneGeometry, type BufferGeometry, type Scene, type Texture } from "three";
import { ORTAK } from "./isik";
import { canliMalzeme, parlamaMalzemesi } from "./malzeme";
import { renkle, type Parca } from "./maket";
import { Kagit, canliAg, donat, KAGIT, KALKIS } from "./kagit";
import { Kukla, kuklaGeometrisi, type KuklaAdi, type Poz } from "./kukla";
import { ara, MEYDAN, RAD, sinir, yum } from "./yollar";

/** Kuklanın bir anı: [t, x, z, yükseklik, yön (0: bize bakar), duruş] */
type An = [number, number, number, number, number, Poz];
type Rol = { ad: KuklaAdi; aksam: An[]; sabah: An };

const DISK = Array.from({ length: 7 }, (_, i): An => {
  const t = 0.04 + (0.36 * i) / 6;
  return [t, -9.32 + 5.1 * yum(0.04, 0.4, t), 4.72, 0, 90, "it"];
});
/** Projektörün yeri: kâğıdın iki yanında [x, y, z] */
const LAMBA: [number, number, number] = [7.75, 4.2, 2.2];
/** Askıdaki iki boyacının x payı */
const BOYACI = [-1.15, 1.05];

const ROLLER: Rol[] = [
  { ad: "teknisyen", aksam: [[0, -9.32, 4.72, 0, 90, "it"], ...DISK, [0.52, -5.3, 5.3, 0, 140, "goster"], [1, -5.6, 5.6, 0, 150, "goster"], [1.7, -5.6, 5.6, 0, 160, "dur"], [2.3, -4.35, 3.3, 0, 270, "it"], [2.42, -4.35, 3.3, 0, 270, "it"], [2.78, -10.2, 3.3, 0, 270, "it"], [2.98, -7.7, 6, 0, 20, "sevin"], [3.14, -7.7, 6, 0, 10, "sevin"], [3.66, -21, 9, 0, 270, "dur"]], sabah: [0, -9.32, 4.72, 0, 60, "salla"] },
  { ad: "ciftci", aksam: [[0, -7.1, 6.5, 0, 120, "dur"], [0.1, -7.1, 6.5, 0, 120, "dur"], [0.34, -5.7, 6.3, 0, 180, "cek"], [1.8, -5.7, 6.3, 0, 180, "cek"], [2.2, -6.2, 6.6, 0, 150, "dur"], [2.74, -6.2, 6.6, 0, 150, "dur"], [2.9, -6.1, 6.7, 0, 14, "sevin"], [3.12, -6.1, 6.7, 0, 14, "sevin"], [3.66, -20, 10.4, 0, 270, "dur"]], sabah: [0, -6.9, 6.5, 0, 20, "dur"] },
  { ad: "asci", aksam: [[0, 6.6, 6.4, 0, 215, "dur"], [0.12, 6.6, 6.4, 0, 215, "dur"], [0.34, 5.7, 6.3, 0, 180, "cek"], [1.8, 5.7, 6.3, 0, 180, "cek"], [2.2, 6.1, 6.6, 0, 200, "goster"], [2.74, 6.1, 6.6, 0, 200, "dur"], [2.92, 5.4, 6.7, 0, -12, "sevin"], [3.12, 5.4, 6.7, 0, -12, "sevin"], [3.66, 20, 9.8, 0, 90, "dur"]], sabah: [0, 6.4, 6.4, 0, -20, "salla"] },
  { ad: "ebe", aksam: [[0, -3.7, 6.6, 0, 160, "dur"], [0.55, -3.7, 6.6, 0, 170, "dur"], [0.9, -3.15, 3.7, 0.12, 180, "dur"]], sabah: [0, -3.6, 6.5, 0, 8, "dur"] },
  { ad: "kuafor", aksam: [[0, 3.6, 6.7, 0, 200, "dur"], [0.5, 3.6, 6.7, 0, 200, "dur"], [0.92, -0.95, 3.7, 0.12, 180, "dur"]], sabah: [0, 3.7, 6.6, 0, -14, "salla"] },
  { ad: "muhendis", aksam: [[0, -1.75, 6.2, 0, 190, "goster"], [0.6, -1.75, 6.2, 0, 175, "goster"], [1, -3.4, 7.2, 0, 170, "goster"], [2.7, -3.4, 7.2, 0, 165, "goster"], [2.9, -3.9, 6.9, 0, 8, "sevin"], [3.14, -3.9, 6.9, 0, 8, "sevin"], [3.66, -19, 12, 0, 270, "dur"]], sabah: [0, -1.9, 6.1, 0, 190, "goster"] },
  { ad: "ogretmen", aksam: [[0, 1.9, 6.1, 0, 170, "dur"], [0.55, 1.9, 6.1, 0, 170, "dur"], [0.95, 3.2, 6.5, 0, 195, "goster"], [2.7, 3.2, 6.5, 0, 195, "goster"], [2.92, 3.1, 6.9, 0, -6, "sevin"], [3.14, 3.1, 6.9, 0, -6, "sevin"], [3.66, 18, 12.4, 0, 90, "dur"]], sabah: [0, 2, 6.2, 0, 176, "dur"] },
  { ad: "marangoz", aksam: [[0, 5.95, 1.35, 5.86, 215, "dur"], [1, 5.95, 1.35, 5.86, 235, "goster"], [1.8, 5.95, 1.35, 5.86, 235, "goster"], [2.2, 5.95, 1.35, 5.86, 215, "dur"]], sabah: [0, 5.95, 1.35, 5.86, -10, "salla"] },
  { ad: "garson", aksam: [[0, 9.2, 5.6, 0, 250, "tut"], [0.3, 9.2, 5.6, 0, 250, "tut"], [0.9, 9.4, 6.4, 0, 215, "tut"], [1.9, 9.4, 6.4, 0, 215, "tut"], [2.35, 1.2, 8.6, 0, 200, "tut"], [2.72, 1.2, 8.6, 0, 200, "tut"], [2.94, 1.4, 7.1, 0, 0, "sevin"], [3.14, 1.4, 7.1, 0, 0, "sevin"], [3.66, 17, 14, 0, 90, "dur"]], sabah: [0, 9, 5.8, 0, -36, "tut"] },
  { ad: "kurye", aksam: [[0, 12.4, 7.4, 0, 250, "tut"], [0.12, 12.4, 7.4, 0, 250, "tut"], [0.6, 8, 7.3, 0, 225, "dur"], [2.6, 8, 7.3, 0, 205, "dur"], [2.92, 7, 6.8, 0, -18, "sevin"], [3.14, 7, 6.8, 0, -18, "sevin"], [3.66, 21, 8.4, 0, 90, "dur"]], sabah: [0, 11, 7.2, 0, -44, "dur"] },
  { ad: "yazilimci", aksam: [[0, -11.8, 5.5, -0.04, 112, "otur"], [2.5, -11.8, 5.5, -0.04, 112, "otur"], [2.6, -11.6, 6.3, 0, 100, "dur"], [2.94, -2, 7.1, 0, 4, "sevin"], [3.14, -2, 7.1, 0, 4, "sevin"], [3.66, -18, 14, 0, 270, "dur"]], sabah: [0, -11.8, 5.5, -0.04, 50, "otur"] },
];
/** Boyacıların askıdan indikten sonrası */
const BOYACI_SONRA: An[][] = [
  [[2.86, 0, 3.6, 0.12, 180, "dur"], [2.98, -0.55, 7, 0, 2, "sevin"], [3.14, -0.55, 7, 0, 2, "sevin"], [3.66, -17, 15.5, 0, 270, "dur"]],
  [[2.86, 0, 3.6, 0.12, 180, "dur"], [2.98, 4.2, 6.9, 0, -8, "sevin"], [3.14, 4.2, 6.9, 0, -8, "sevin"], [3.66, 17, 15.8, 0, 90, "dur"]],
];
/** Marangoz iskeleyle birlikte açılır, sonra o da gider */
const SAHIP: An[] = [[0, 0.35, 9.7, 0, 182, "dur"], [0.6, 0.35, 9.7, 0, 178, "dur"], [1, -0.7, 9.5, 0, 176, "dur"], [2.6, -0.7, 9.5, 0, 180, "dur"], [2.8, -0.7, 9.5, 0, 180, "kaldir"], [3.1, -0.7, 9.5, 0, 180, "sevin"], [3.5, -0.7, 9.5, 0, 180, "dur"], [3.9, 1.7, 8.2, 0, 188, "dur"], [6, 1.7, 8.2, 0, 188, "dur"]];

const enYakinAci = (a: number, b: number) => a + ((((b - a) % 360) + 540) % 360) - 180;

/** İki an arasını yürüyerek geçirir */
export function anaGore(k: Kukla, L: An[], t: number, zaman: number, dx = 0) {
  let i = 0;
  while (i < L.length - 2 && L[i + 1][0] <= t) i++;
  const a = L[i];
  const b = L[Math.min(i + 1, L.length - 1)];
  const u = b[0] > a[0] ? sinir(0, (t - a[0]) / (b[0] - a[0]), 1) : 1;
  const yol = Math.hypot(b[1] - a[1], b[2] - a[2]);
  const yurur = yol > 0.25 && (b[3] < 1 || a[3] < 1);
  const e = yurur ? u * 0.75 + yum(0, 1, u) * 0.25 : yum(0, 1, u);
  const x = ara(a[1], b[1], e);
  const z = ara(a[2], b[2], e);
  k.grup.position.set(x + dx, ara(a[3], b[3], yurur ? yum(0.7, 1, u) * (b[3] > a[3] ? 1 : 0) + (b[3] > a[3] ? 0 : yum(0, 0.3, u)) : e), z);
  const itiyor = a[5] === "it" && b[5] === "it";
  if (yurur) {
    const gidis = itiyor ? a[4] : Math.atan2(b[1] - a[1], b[2] - a[2]) / RAD;
    const pay = sinir(0, (yol / 2) * 0.9, 0.5);
    const don = Math.min(0.42, 0.35 / Math.max(yol, 0.8) + 0.06);
    const y = u < don ? ara(a[4], enYakinAci(a[4], gidis), u / don) : u > 1 - don ? ara(gidis, enYakinAci(gidis, b[4]), (u - 1 + don) / don) : gidis;
    k.grup.rotation.y = y * RAD;
    const yurume = sinir(0, Math.min(u, 1 - u) / Math.min(0.12, pay), 1);
    k.durus(a[5], b[5], u < 0.12 ? 0 : yum(0.86, 1, u), zaman, yol * e, yurume);
  } else {
    k.grup.rotation.y = ara(a[4], enYakinAci(a[4], b[4]), e) * RAD;
    k.durus(a[5], b[5], yum(0.55, 1, u), zaman);
  }
}

export class Meydan {
  readonly grup = new Group();
  readonly kagit: Kagit;
  readonly kuklalar: { rol: Rol; k: Kukla }[];
  readonly sahip: Kukla;
  private iskele: [Mesh, Mesh];
  private aski = new Group();
  private rulo: Mesh[];
  private halat: Mesh[];
  private askiIp: Mesh[];
  private lamba: { parla: { value: number }; hale: Mesh }[];
  /** Soru balonunun çıktığı yer */
  readonly soran: Kukla;

  constructor(sahne: Scene, takim: Record<string, Parca>, iskele: Record<string, Parca>, portre: Texture) {
    this.kagit = new Kagit(portre);
    this.grup.position.set(0, 0, MEYDAN);
    sahne.add(this.grup);
    this.grup.add(this.kagit.grup);

    // iskele huş renginde: maketin beyazından kopmaz
    Object.values(iskele).forEach((p) =>
      renkle(p, (r, g, b) => {
        if (r < b + 0.06) return [r, g, b];
        const l = Math.min(1.12, 0.62 + (0.3 * r + 0.59 * g + 0.11 * b) * 0.75);
        return [0.93 * l * 0.72 + r * 0.28, 0.83 * l * 0.72 + g * 0.28, 0.67 * l * 0.72 + b * 0.28];
      }),
    );
    const mat = canliMalzeme({ tur: "duz" });
    const esya = (ad: string, x = 0, y = 0, z = 0, r = 0, o = 1) => {
      const p = iskele[ad];
      const g = p.geo.clone();
      donatParca(g, p);
      const m = canliAg(g, mat);
      m.position.set(x, y, z);
      m.rotation.y = r * RAD;
      m.scale.setScalar(o);
      return m;
    };
    this.iskele = [esya("iskele_sol"), esya("iskele_sag")];
    this.grup.add(...this.iskele);
    // akşam işi aydınlatan iki projektör, alçak kulelerin üstünde
    this.lamba = [-1, 1].map((y, n) => {
      const parla = { value: 0 };
      const ayak = canliAg(donat(new CylinderGeometry(0.05, 0.05, 1.1, 8), [0.24, 0.31, 0.38]), mat);
      ayak.position.set(y * LAMBA[0], LAMBA[1] - 0.6, LAMBA[2]);
      const govde = canliAg(
        donat(new CylinderGeometry(0.42, 0.26, 0.5, 20).rotateX(Math.PI / 2), [0.24, 0.31, 0.38]),
        canliMalzeme({ tur: "duz", uni: { uParla: parla }, tanim: "uniform float uParla;", parca: "float on = step(0.24, vY.z); c = mix(c, vec3(0.93, 0.92, 0.88), on); isima = vec3(1.0, 0.86, 0.62) * on * uParla;" }),
      );
      govde.position.set(y * LAMBA[0], LAMBA[1], LAMBA[2]);
      govde.rotation.set(-0.24, -y * 1.9, 0, "YXZ");
      const hale = new Mesh(donat(new PlaneGeometry(4.6, 4.6)), parlamaMalzemesi("lamba"));
      hale.position.set(y * (LAMBA[0] - 0.3), LAMBA[1] + 0.05, LAMBA[2] + 0.3);
      hale.renderOrder = 8;
      this.iskele[n].add(ayak, govde, hale);
      return { parla, hale };
    });
    const merdiven = esya("merdiven", -7.75, 0, 3.02, 0, 0.66);
    merdiven.rotation.x = -0.16;
    this.iskele[0].add(merdiven);
    this.grup.add(esya("palet", -11.9, 0, 5.4, 28), esya("palet", -11.9, 0.19, 5.4, 24), esya("palet", 9.6, 0, 8.4, -24));
    for (const [x, z] of [[9.2, 8.2], [9.95, 8.7], [2.7, 5.2]] as const) this.grup.add(esya("kova", x, x > 9 ? 0.19 : 0, z, x * 40, 1.15));

    // askı, kovası ve boyacıların ruloları
    this.aski.add(esya("sepet"), esya("kova", 0, 0, 0.3, 30));
    this.grup.add(this.aski);
    this.rulo = [esya("rulo"), esya("rulo")];
    this.grup.add(...this.rulo);
    const ip = donat(new BoxGeometry(0.05, 1, 0.05), [0.66, 0.6, 0.55]);
    this.halat = [canliAg(ip, mat), canliAg(ip, mat)];
    this.askiIp = [canliAg(ip, mat), canliAg(ip, mat)];
    this.grup.add(...this.halat, ...this.askiIp);

    this.kuklalar = ROLLER.map((rol, i) => ({ rol, k: new Kukla(kuklaGeometrisi(takim, rol.ad), i) }));
    this.sahip = new Kukla(kuklaGeometrisi(takim, "mezun"), 3.3);
    this.kuklalar.forEach(({ k }) => this.grup.add(k.grup));
    this.grup.add(this.sahip.grup);
    this.soran = this.kuklalar.find((x) => x.rol.ad === "ogretmen")!.k;
    this.grup.traverse((o) => (o.frustumCulled = false));
  }

  /** `t`: 0 boş kâğıt, 3 bitmiş CV, 3.7 herkes evine gitmiş */
  guncelle(t: number, dt: number, zaman: number, sabah: boolean, isik: number, inis: number) {
    const { kagit } = this;
    kagit.guncelle(t, dt, sabah, isik, inis);
    const s = sabah ? 0 : t;

    // iskele iş bitince iki yana çekilir
    const ac = yum(2.42, 2.8, s) * 5.9;
    this.iskele[0].position.x = -ac;
    this.iskele[1].position.x = ac;
    // projektörler hava kararırken yanar, iş bitince önce soldaki sonra sağdaki söner
    this.lamba.forEach(({ parla, hale }, n) => {
      const guc = yum(1.88 + n * 0.12, 2.2 + n * 0.12, s) * (1 - yum(3.3 + n * 0.12, 3.35 + n * 0.12, s));
      parla.value = guc;
      hale.visible = guc > 0.01;
      (hale.material as ReturnType<typeof parlamaMalzemesi>).uniforms.uGuc.value = guc * 0.6;
      ORTAK.uProj.value[n].set((n ? 1 : -1) * (LAMBA[0] + ac), LAMBA[1], MEYDAN + LAMBA[2] + 0.4, guc * 1.5);
    });

    // askı: yerde bekler, yükselir, boyayı izler, iner
    const cik = yum(1.5, 1.82, s) - yum(2.64, 2.86, s);
    const yanas = yum(1.82, 1.9, s) - yum(2.6, 2.66, s);
    const p = Kagit.boyaPayi(s);
    const ax = -2.05 + (kagit.sari.yari * 2 - 4) * p;
    this.aski.position.set(ax, 0.14 + 5.5 * cik, 3.4 - 1.3 * yum(1.42, 1.56, s) + 1.3 * yum(2.72, 2.86, s) - 1.5 * yanas);
    this.askiIp.forEach((i, n) => {
      i.visible = s > 1.38 && s < 2.88;
      ipGer(i, ax + (n ? 2.1 : -2.1), this.aski.position.y + 0.95, this.aski.position.z + 0.3, ax + (n ? 2.1 : -2.1), KAGIT.boy + 0.1, 0.05);
    });

    this.kuklalar.forEach(({ rol, k }) => {
      const n = rol.ad === "ebe" ? 0 : rol.ad === "kuafor" ? 1 : -1;
      if (sabah) {
        anaGore(k, [rol.sabah, [...rol.sabah] as An], 0, zaman);
        k.grup.visible = true;
        return;
      }
      if (n >= 0 && s > 0.92 && s < 2.86) {
        // askıda: boyarken kol gider gelir
        k.grup.position.set(ax + BOYACI[n], this.aski.position.y - 0.02, this.aski.position.z + 0.28);
        k.grup.rotation.y = 180 * RAD;
        k.durus("dur", "boya", yum(1.84, 1.92, s) - yum(2.58, 2.64, s), zaman);
      } else if (n >= 0 && s >= 2.86) {
        const L = BOYACI_SONRA[n].map((a) => [...a] as An);
        L[0][1] = ax + BOYACI[n];
        anaGore(k, L, s, zaman);
      } else if (n >= 0) {
        const L = rol.aksam.map((a) => [...a] as An);
        L[L.length - 1][1] = ax + BOYACI[n];
        anaGore(k, L, s, zaman);
      } else if (rol.ad === "marangoz") {
        anaGore(k, rol.aksam, s, zaman, ac);
      } else anaGore(k, rol.aksam, s, zaman);
      k.grup.visible = s < 3.64;
      if (rol.ad === "marangoz") k.grup.visible = s < 3.45;
    });
    // CV'nin sahibi gece kâğıdın önünde yalnız kalır
    this.sahip.grup.visible = !sabah && s < 5.4;
    if (!sabah) anaGore(this.sahip, SAHIP, s, zaman);

    // rulolar boyacıların elinde
    this.rulo.forEach((r, n) => {
      const k = this.kuklalar.find((x) => x.rol.ad === (n ? "kuafor" : "ebe"))!.k;
      r.visible = !sabah && s > 1.86 && s < 2.62;
      const a = 1.72 + 0.3 * Math.sin((zaman + k.faz * 1.7) * 5);
      const g = k.grup.position;
      r.position.set(g.x - 0.46, g.y + 0.905 - Math.cos(a) * 0.46 + 0.5, g.z - Math.sin(a) * 0.46 - 0.06);
      r.rotation.set(-0.18, 0, 0);
    });
    // halatlar: çatı kirişinden çekenlerin eline
    const ceker = !sabah && ((s > 0.36 && s < 0.8) || (s > KALKIS[0][0] && s < KALKIS[3][1]));
    this.halat.forEach((h, n) => {
      const y = n ? 1 : -1;
      h.visible = ceker;
      ipGer(h, y * 5.7, 1.42, 5.85, y * 4.3, KAGIT.boy + 0.1, 0.02);
    });
  }
}

/** İpi iki nokta arasına gerer */
function ipGer(o: Mesh, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  o.scale.y = d;
  o.rotation.set(0, 0, 0);
  o.rotation.order = "ZXY";
  o.rotation.z = -Math.asin((x1 - x0) / d);
  o.rotation.x = Math.atan2(z1 - z0, y1 - y0);
}
/** Sıkıştırılmış köşeleri gerçek ölçüsüne açar; gölge payı dördüncü sayıdan gelir */
function donatParca(g: BufferGeometry, p: Parca) {
  const a = g.attributes.position.array as Int16Array;
  const n = g.attributes.position.count;
  const golge = new Float32Array(n);
  const konum = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) konum[i * 3 + j] = (a[i * 4 + j] / 32767) * p.olcek + p.merkez[j];
    golge[i] = a[i * 4 + 3] / 32767;
  }
  g.setAttribute("position", new BufferAttribute(konum, 3));
  g.setAttribute("golge", new BufferAttribute(golge, 1));
}
