import s from "./acilis.module.css";
import { PORTRELER } from "./varlik";
import { PORTRE_SAYISI } from "./veri";

/** Yüz, yuvarlağı biraz taşarak doldurur; şerit de o kadar büyütülür (acilis.module.css → .portre) */
const PAY = 1.1;

/** Mahalledeki kuklanın yüzü; `no` portre.webp şeridindeki sırası */
export const Portre = ({ no }: { no: number }) => (
  <i className={s.portre} style={{ backgroundImage: PORTRELER, backgroundPositionX: `${(((no * PAY + (PAY - 1) / 2) / (PORTRE_SAYISI * PAY - 1)) * 100).toFixed(3)}%` }} aria-hidden />
);
