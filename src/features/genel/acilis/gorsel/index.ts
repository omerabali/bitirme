// Sahne resimleri ve katmanları. Ölçüler 2720×1536 resme göredir; nasıl üretildikleri README.md'de.
import type { Meslek } from "../veri";
import binaAnaokulu from "./bina-anaokulu.webp";
import binaFirin from "./bina-firin.webp";
import binaKlinik from "./bina-klinik.webp";
import binaKuafor from "./bina-kuafor.webp";
import binaOfis from "./bina-ofis.webp";
import binaSantiye from "./bina-santiye.webp";
import binaServis from "./bina-servis.webp";
import geceAnaokulu from "./gece-anaokulu.webp";
import geceCvKucuk from "./gece-cv-1280.webp";
import geceCv from "./gece-cv-2560.webp";
import geceFirin from "./gece-firin.webp";
import geceKlinik from "./gece-klinik.webp";
import geceKuafor from "./gece-kuafor.webp";
import geceMahalleKucuk from "./gece-mahalle-1280.webp";
import geceMahalle from "./gece-mahalle-2560.webp";
import geceOfis from "./gece-ofis.webp";
import geceSantiye from "./gece-santiye.webp";
import geceServis from "./gece-servis.webp";
import geceYol from "./gece-yol.webp";
import kalem from "./kalem.webp";
import firinci from "./kisi-firinci.webp";
import hemsire from "./kisi-hemsire.webp";
import isci from "./kisi-isci.webp";
import ogretmen from "./kisi-ogretmen.webp";
import yuk from "./kisi-yuk.webp";
import mahalleKucuk from "./mahalle-1280.webp";
import mahalle from "./mahalle-2560.webp";
import safakKucuk from "./safak-1280.webp";
import safak from "./safak-2560.webp";
import varisKucuk from "./varis-1280.webp";
import varis from "./varis-2560.webp";
import varisAksamKucuk from "./varis-aksam-1280.webp";
import varisAksam from "./varis-aksam-2560.webp";
import varisGeceKucuk from "./varis-gece-1280.webp";
import varisGece from "./varis-gece-2560.webp";

export const RW = 2720;
export const RH = 1536;

const cift = (buyuk: { src: string }, kucuk: { src: string }) => ({ src: buyuk.src, srcSet: `${kucuk.src} 1280w, ${buyuk.src} 2560w` });
/** Telefonda küçük resim seçilsin diye bilerek dar yazılır: 1280 piksellik resim 620 piksellik sahneye yeter */
export const SAHNE_BOYU = "(max-width: 700px) 340px, min(100vw, 1900px)";

/** Aynı sahnenin saatleri. Hepsi piksel piksel örtüşür. */
export const GECE_CV = cift(geceCv, geceCvKucuk);
export const GECE = cift(geceMahalle, geceMahalleKucuk);
export const SAFAK = cift(safak, safakKucuk);
export const GUNDUZ = cift(mahalle, mahalleKucuk);
export const VARIS = { gunduz: cift(varis, varisKucuk), aksam: cift(varisAksam, varisAksamKucuk), gece: cift(varisGece, varisGeceKucuk) };

export type Kutu = readonly [x: number, y: number, en: number, boy: number];
export const YOL = { src: geceYol.src, kutu: [542, 601, 1642, 935] as Kutu };
/** Kalemin ucu resminin sol altında: (8, 176) */
export const KALEM = { src: kalem.src, en: 180, boy: 196, uc: [8, 176] as const };

/** Kendi başına kıpırdayan küçük parça: çalışan zıplar, vincin yükü iner kalkar */
export type Kisi = { src: string; kutu: Kutu; yuk?: boolean };
export type Yapi = { id: Meslek["id"]; gunduz: string; gece: string; kutu: Kutu; on: number; kisi?: Kisi };

/** İş yerleri, sayfadan yükselme sırasıyla. "on": öndeki bina arkadakini örter */
export const BINALAR: Yapi[] = [
  { id: "klinik", gunduz: binaKlinik.src, gece: geceKlinik.src, kutu: [966, 497, 515, 392], on: 1, kisi: { src: hemsire.src, kutu: [1248, 728, 45, 95] } },
  { id: "firin", gunduz: binaFirin.src, gece: geceFirin.src, kutu: [1360, 418, 458, 344], on: 2, kisi: { src: firinci.src, kutu: [1669, 581, 54, 103] } },
  { id: "servis", gunduz: binaServis.src, gece: geceServis.src, kutu: [1370, 702, 493, 367], on: 3 },
  { id: "santiye", gunduz: binaSantiye.src, gece: geceSantiye.src, kutu: [1653, 264, 380, 409], on: 1, kisi: { src: yuk.src, kutu: [1845, 417, 52, 70], yuk: true } },
  { id: "ofis", gunduz: binaOfis.src, gece: geceOfis.src, kutu: [1833, 471, 531, 507], on: 3, kisi: { src: isci.src, kutu: [1995, 822, 27, 85] } },
  { id: "anaokulu", gunduz: binaAnaokulu.src, gece: geceAnaokulu.src, kutu: [1542, 945, 642, 380], on: 4, kisi: { src: ogretmen.src, kutu: [1779, 1116, 85, 106] } },
  { id: "kuafor", gunduz: binaKuafor.src, gece: geceKuafor.src, kutu: [2074, 770, 486, 381], on: 4 },
];
