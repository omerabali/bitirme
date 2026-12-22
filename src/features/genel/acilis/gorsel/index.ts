// Sahne resimleri ve katmanları. Ölçüler 2720×1536 resme göredir; nasıl üretildikleri README.md'de.
import type { Meslek } from "../veri";
import anaokulu from "./bina-anaokulu.webp";
import firin from "./bina-firin.webp";
import klinik from "./bina-klinik.webp";
import kuafor from "./bina-kuafor.webp";
import ofis from "./bina-ofis.webp";
import santiye from "./bina-santiye.webp";
import servis from "./bina-servis.webp";
import bos from "./bos.webp";
import cvKucuk from "./cv-1280.webp";
import cv from "./cv-2560.webp";
import kalem from "./kalem.webp";
import mahalleKucuk from "./mahalle-1280.webp";
import mahalle from "./mahalle-2560.webp";
import varisKucuk from "./varis-1280.webp";
import varis from "./varis-2560.webp";
import yol from "./yol.webp";

export const RW = 2720;
export const RH = 1536;

const cift = (buyuk: { src: string }, kucuk: { src: string }) => ({ src: buyuk.src, srcSet: `${kucuk.src} 1280w, ${buyuk.src} 2560w` });
export const CV = cift(cv, cvKucuk);
export const MAHALLE = cift(mahalle, mahalleKucuk);
export const VARIS = cift(varis, varisKucuk);
export const SAHNE_BOYU = "(max-width: 700px) 680px, min(100vw, 1900px)";

type Kutu = readonly [x: number, y: number, en: number, boy: number];
export const YOL = { src: yol.src, kutu: [542, 601, 1642, 935] as Kutu };
export const BOS = { src: bos.src, kutu: [1115, 526, 1327, 807] as Kutu };
/** Kalemin ucu resminin sol altında: (8, 176) */
export const KALEM = { src: kalem.src, en: 180, boy: 196, uc: [8, 176] as const };

/** İş yerleri, sayfadan yükselme sırasıyla. "on": öndeki bina arkadakini örter */
export const BINALAR: { id: Meslek["id"]; src: string; kutu: Kutu; on: number }[] = [
  { id: "klinik", src: klinik.src, kutu: [966, 497, 515, 392], on: 1 },
  { id: "firin", src: firin.src, kutu: [1360, 418, 458, 344], on: 2 },
  { id: "servis", src: servis.src, kutu: [1370, 702, 493, 367], on: 3 },
  { id: "santiye", src: santiye.src, kutu: [1653, 264, 380, 409], on: 1 },
  { id: "ofis", src: ofis.src, kutu: [1833, 471, 531, 507], on: 3 },
  { id: "anaokulu", src: anaokulu.src, kutu: [1542, 945, 642, 380], on: 4 },
  { id: "kuafor", src: kuafor.src, kutu: [2074, 770, 486, 381], on: 4 },
];
