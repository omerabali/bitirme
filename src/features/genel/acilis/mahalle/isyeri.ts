// Altı iş yeri. İlk üçünün kapısına sarı çizgiden bir yol ayrılır; sırası gelince çatısı açılır.
import { Group, Mesh, type Scene, type ShaderMaterial, type Texture } from "three";
import { cizgiMalzemesi, isYeriMalzemesi, lekeMalzemesi, parlamaMalzemesi, renkliMalzeme, zeminMalzemesi } from "./malzeme";
import type { Parca } from "./maket";
import { Kukla, kuklaGeometrisi, type KuklaAdi, type Poz } from "./kukla";
import { ORTAK } from "./isik";
import { ag, yatay } from "./sokak";
import { ARSA, cadde, DURAK, Egri, eksen, kose, RAD, yum, type Nokta } from "./yollar";

export type IsYeriAdi = "klinik" | "firin" | "servis" | "anaokulu" | "kuafor" | "santiye";
export const IS_YERLERI: IsYeriAdi[] = ["klinik", "firin", "servis", "anaokulu", "kuafor", "santiye"];
/** Ön cephedeki kapının x'i */
const KAPI: Record<IsYeriAdi, number> = { klinik: -3.85, firin: 0.8, servis: 4.35, kuafor: 0, santiye: 0.55, anaokulu: 0 };
/** O işe giren kukla */
export const ISCI: Record<IsYeriAdi, KuklaAdi> = { klinik: "ebe", firin: "asci", servis: "teknisyen", anaokulu: "ogretmen", kuafor: "kuafor", santiye: "muhendis" };
/** İçeride çalışanlar: [kukla, x, z, yön, duruş, yükseklik, boy] */
type Calisan = [KuklaAdi, number, number, number, Poz, number?, number?];
const ICERIDE: Record<IsYeriAdi, Calisan[]> = {
  klinik: [["ebe", 3.15, -0.95, 200, "cal"], ["ebe", 2.9, 1.55, 180, "cal"], ["ogretmen", -2.6, -3.05, 0, "dur"], ["mezun", -4.88, 1.98, 90, "otur"]],
  firin: [["asci", -0.5, -2.95, 0, "cal"], ["asci", -2.2, -1.35, 110, "goster"], ["garson", -3, 1.25, 0, "dur"], ["yazilimci", -2.2, 3.1, 180, "dur"]],
  servis: [["teknisyen", -3.2, -0.55, 0, "kaldir"], ["teknisyen", 0.95, -2.05, 200, "cal"], ["marangoz", -2.6, -3, 0, "cal"], ["mezun", 3.95, 1.55, -90, "otur"]],
  anaokulu: [["ogretmen", 2.9, -2.75, 0, "otur"], ["garson", -2, -1.95, 60, "cal"], ["mezun", 2.15, -1.35, 155, "dur", 0, 0.62], ["kurye", 3.1, -0.75, 180, "salla", 0, 0.62], ["yazilimci", 3.85, -1.55, 230, "dur", 0, 0.62], ["kurye", -3.35, -2.5, 180, "cal", 0, 0.6]],
  santiye: [["muhendis", -1.9, 2.65, 0, "cal"], ["muhendis", -1, -1.6, 150, "goster", 3.14], ["marangoz", 1.1, 0.55, -60, "goster"], ["muhendis", 4.7, -1, 90, "cal", 3.16]],
  kuafor: [["kuafor", -3.95, -2.4, 0, "cal"], ["garson", -3.95, -2.72, 0, "otur", 0.12], ["kuafor", 2.2, -2.35, 0, "cal"], ["kurye", 2.2, -2.72, 0, "otur", 0.12], ["yazilimci", 2.7, 0.85, 0, "dur"]],
};

export type IsYeriVarlik = { parca: Record<string, Parca>; doku: Texture; golge: Texture; cati: Texture | null };

type Yer = { grup: Group; kisiler: { k: Kukla; poz: Poz }[]; cati?: Mesh; catiY: number; kol?: Group; lift?: Mesh; liftY: number; acik: number; ic: ShaderMaterial };

export class IsYerleri {
  sira: IsYeriAdi[] = [...IS_YERLERI];
  /** İlk üç kapıya giden yollar: caddenin başından kapı önüne */
  yol: Egri[] = [];
  /** Yolun caddeden ayrıldığı z */
  ayrim: number[] = [];
  private dal: { cizgi: Mesh; isik: Mesh }[] = [];
  private yer: Partial<Record<IsYeriAdi, Yer>> = {};
  private buyukKol = new Group();
  constructor(private sahne: Scene) {
    this.yerles();
  }
  /** Binalar yollardan sonra yüklenir; hazır olunca yerlerine konur */
  ekle(varlik: Record<IsYeriAdi, IsYeriVarlik>, takim: Record<string, Parca>) {
    const { sahne } = this;
    const renkli = renkliMalzeme();
    const avlu = zeminMalzemesi("#f8fafb");
    const kalip = new Map<KuklaAdi, ReturnType<typeof kuklaGeometrisi>>();
    const geo = (a: KuklaAdi) => kalip.get(a) ?? kalip.set(a, kuklaGeometrisi(takim, a)).get(a)!;
    for (const id of IS_YERLERI) {
      const v = varlik[id];
      const grup = new Group();
      sahne.add(grup);
      const golge = new Mesh(yatay(20, 18), lekeMalzemesi(v.golge));
      golge.position.set(1.2, 0.016, -0.6);
      golge.renderOrder = 2;
      const av = new Mesh(yatay(15.6, 17.2), avlu);
      av.position.set(0, -0.057, 1.9);
      const bina = v.parca[id];
      const ic = isYeriMalzemesi(v.doku, bina.olcek, bina.merkez);
      grup.add(golge, av, ag(bina, ic));
      const y: Yer = (this.yer[id] = { grup, kisiler: [], catiY: 0, liftY: 0, acik: 0, ic });
      for (const [ad, p] of Object.entries(v.parca)) {
        if (ad === id || ad.includes("_k_")) continue;
        if (ad.endsWith("_cati") && v.cati) {
          y.cati = ag(p, isYeriMalzemesi(v.cati, p.olcek, p.merkez, true));
          y.catiY = y.cati.position.y;
          grup.add(y.cati);
        } else if (ad === "santiye_vinckol") {
          y.kol = new Group();
          y.kol.position.set(-5.9, 0, -4.6);
          y.kol.add(ag(p, renkli, -5.9, -4.6));
          grup.add(y.kol);
        } else {
          const o = ag(p, renkli);
          if (ad === "servis_lift") {
            y.lift = o;
            y.liftY = o.position.y;
          }
          grup.add(o);
        }
      }
      ICERIDE[id].forEach(([ad, x, z, yon, poz, yuk = 0, boy = 1], i) => {
        const k = new Kukla(geo(ad), i * 1.3 + id.length);
        k.grup.position.set(x, yuk + 0.1, z);
        k.grup.rotation.y = yon * RAD;
        k.grup.scale.setScalar(boy);
        k.ag.layers.disable(1);
        grup.add(k.grup);
        y.kisiler.push({ k, poz });
      });
      grup.traverse((o) => (o.frustumCulled = false));
    }
    // arkadaki büyük şantiye: ufukta bir vinç
    const s = varlik.santiye;
    const buyuk = new Group();
    buyuk.position.set(60, 0, -104);
    buyuk.scale.setScalar(3.7);
    buyuk.add(ag(s.parca.santiye, isYeriMalzemesi(s.doku, s.parca.santiye.olcek, s.parca.santiye.merkez, true)), ag(s.parca.santiye_vinc, renkli));
    this.buyukKol.position.set(-5.9, 0, -4.6);
    this.buyukKol.add(ag(s.parca.santiye_vinckol, renkli, -5.9, -4.6));
    buyuk.add(this.buyukKol);
    sahne.add(buyuk);
    this.yerles();
  }

  /** Bu iş yerini ilk durağa alır */
  sec(id: IsYeriAdi) {
    this.sira = [...IS_YERLERI];
    const i = this.sira.indexOf(id);
    if (i > 0) [this.sira[0], this.sira[i]] = [this.sira[i], this.sira[0]];
    this.yerles();
  }
  private yerles() {
    this.sira.forEach((id, i) => {
      const [x, d, r] = ARSA[i];
      this.yer[id]?.grup.position.set(x, 0, DURAK[d]);
      this.yer[id]?.grup.rotation.set(0, r * RAD, 0);
    });
    this.dal.forEach((d) => {
      for (const o of [d.cizgi, d.isik]) {
        this.sahne.remove(o);
        o.geometry.dispose();
        (o.material as ShaderMaterial).dispose();
      }
    });
    this.yol = [];
    this.ayrim = [];
    this.dal = [0, 1, 2].map((i) => {
      const [x, d, r] = ARSA[i];
      const c = Math.cos(r * RAD);
      const s = Math.sin(r * RAD);
      const W = (a: number, b: number): Nokta => [x + a * c + b * s, DURAK[d] - a * s + b * c];
      const k = KAPI[this.sira[i]];
      const kapi = W(k, 4.35);
      const on = W(k, 6.5);
      const z = on[1];
      const a: Nokta = [eksen(z + 5), z + 5];
      const b: Nokta = [eksen(z), z];
      const P: Nokta[] = [a, ...kose(a, b, on, 2.2), ...kose(b, on, kapi, 1), kapi];
      const E = new Egri(P);
      const cizgi = new Mesh(E.serit(0.95), cizgiMalzemesi("yol"));
      const isik = new Mesh(E.serit(6.4), parlamaMalzemesi("yol", 0.42));
      cizgi.position.y = 0.014;
      isik.position.y = 0.055;
      [cizgi, isik].forEach((o, n) => {
        o.frustumCulled = false;
        o.renderOrder = n ? 6 : 1;
        this.sahne.add(o);
      });
      ORTAK.uDal.value[i].set(b[0], b[1], on[0], on[1]);
      this.ayrim.push(z + 5);
      this.yol.push(new Egri([...cadde(118, z + 5), ...P]));
      return { cizgi, isik };
    });
  }
  /** Çatının üstündeki nokta (ilan iğnesi buraya saplanır) */
  tepe(n: number): [number, number, number] {
    const [x, d] = ARSA[n];
    return [x, 4.4, DURAK[d] + 1];
  }
  /**
   * `acik`: ilk üç iş yerinin çatı açıklığı, `dal`: kapıya giden çizginin boyu, `isik`: gece içerinin aydınlığı
   */
  guncelle(zaman: number, dt: number, hemen: boolean, acik: number[], dal: number[], isik: number[], yakin: boolean) {
    this.sira.forEach((id, n) => {
      const y = this.yer[id];
      if (!y) return;
      const h = acik[n] ?? 0;
      y.acik = hemen ? h : y.acik + (h - y.acik) * Math.min(1, dt * (h > y.acik ? 4.2 : 6));
      if (y.cati) {
        const opak = 1 - yum(0.42, 0.92, y.acik);
        const m = y.cati.material as ShaderMaterial;
        y.cati.position.y = y.catiY + y.acik * 6.5;
        y.cati.visible = opak > 0.01;
        m.uniforms.uOpak.value = opak;
        m.transparent = opak < 1;
      }
      y.ic.uniforms.uIc.value = isik[n] ?? 0;
      if (y.kol) y.kol.rotation.y = Math.sin(zaman * 0.22) * 0.55 - 0.15;
      if (y.lift) y.lift.position.y = y.liftY - 1.12 * (1 - yum(0.15, 0.95, y.acik));
      const gorun = yakin && (y.acik > 0.01 || id === "santiye");
      y.kisiler.forEach(({ k, poz }) => {
        k.grup.visible = gorun;
        if (gorun) k.durus(poz, poz, 0, zaman);
      });
    });
    this.dal.forEach((d, n) => {
      for (const o of [d.cizgi, d.isik]) {
        o.visible = dal[n] > 0.001;
        (o.material as ShaderMaterial).uniforms.uIle.value = dal[n];
      }
      ORTAK.uDalI.value.setComponent(n, dal[n]);
    });
    this.buyukKol.rotation.y = 0.5 + Math.sin(zaman * 0.1) * 0.25;
  }
}
