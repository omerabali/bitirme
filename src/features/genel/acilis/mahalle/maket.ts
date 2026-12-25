// Blender'da hazırlanan modelleri okur. Biçim: başlık (JSON) + sıkıştırılmış köşe verisi; ayrıntı README'de.
import { BufferAttribute, BufferGeometry, CanvasTexture, NoColorSpace, Sphere, Texture, TextureLoader, Vector3 } from "three";

export type Parca = { ad: string; geo: BufferGeometry; merkez: [number, number, number]; olcek: number };
type Baslik = { ad: string; n: number; i: number; u32: boolean; doku?: boolean; nor?: boolean; mer: [number, number, number]; ol: number; kay: number };

async function ikili(url: string): Promise<ArrayBuffer> {
  const c = await fetch(url);
  if (!c.ok) throw new Error(`${url} gelmedi (${c.status})`);
  if (!url.endsWith(".json")) return c.arrayBuffer();
  const { b64 } = (await c.json()) as { b64: string };
  return Uint8Array.from(atob(b64), (h) => h.charCodeAt(0)).buffer;
}

export async function paketOku(url: string): Promise<Record<string, Parca>> {
  const b = await ikili(url);
  const boy = new DataView(b).getUint32(0, true);
  const liste = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, boy))) as Baslik[];
  const sonuc: Record<string, Parca> = {};
  for (const m of liste) {
    const geo = new BufferGeometry();
    let k = 4 + boy + m.kay;
    const al = (bayt: number) => b.slice(k, (k += bayt));
    geo.setAttribute("position", new BufferAttribute(new Int16Array(al(m.n * 8)), 4, true));
    if (m.nor) geo.setAttribute("normal", new BufferAttribute(new Int8Array(al(m.n * 4)), 4, true));
    if (m.doku) geo.setAttribute("uv", new BufferAttribute(new Uint16Array(al(m.n * 4)), 2, true));
    else geo.setAttribute("renk", new BufferAttribute(new Uint8Array(al(m.n * 4)), 4, true));
    geo.setIndex(new BufferAttribute(m.u32 ? new Uint32Array(al(m.i * 4)) : new Uint16Array(al(m.i * 2)), 1));
    geo.boundingSphere = new Sphere(new Vector3(), 1.8);
    sonuc[m.ad] = { ad: m.ad, geo, merkez: m.mer, olcek: m.ol };
  }
  return sonuc;
}

export const dokuOku = (url: string) =>
  new Promise<Texture>((tamam, hata) =>
    new TextureLoader().load(
      url,
      (d) => {
        d.colorSpace = NoColorSpace;
        d.anisotropy = 8;
        tamam(d);
      },
      undefined,
      () => hata(new Error(`${url} gelmedi`)),
    ),
  );

/** Köşe renklerini değiştirir (0 … 1) */
export function renkle(p: Parca, f: (r: number, g: number, b: number) => [number, number, number]) {
  const a = p.geo.attributes.renk as BufferAttribute;
  const v = a.array as Uint8Array;
  for (let i = 0; i < v.length; i += 4) {
    const c = f(v[i] / 255, v[i + 1] / 255, v[i + 2] / 255);
    for (let j = 0; j < 3; j++) v[i + j] = Math.max(0, Math.min(255, Math.round(c[j] * 255)));
  }
  a.needsUpdate = true;
}

/** Tarayıcı tuvaline çizilen doku (yazılar, gölge lekeleri) */
export function tuvalDokusu(en: number, boy: number, ciz: (c: CanvasRenderingContext2D, en: number, boy: number) => void) {
  const t = document.createElement("canvas");
  t.width = en;
  t.height = boy;
  ciz(t.getContext("2d")!, en, boy);
  const d = new CanvasTexture(t);
  d.colorSpace = NoColorSpace;
  d.anisotropy = 16;
  return d;
}
