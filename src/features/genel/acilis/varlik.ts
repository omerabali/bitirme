/** 3B modellerin adresi: public/acilis */
export const VARLIK = { kok: "/acilis/", uzanti: ".bin" };
/** Mahallelinin yüzleri: yan yana tek şerit */
export const PORTRELER = `url(${VARLIK.kok}portre.webp)`;
/** 3B sahne açılana kadar ve açılamazsa gösterilen durak kareleri */
export const kare = (durak: number, dar: boolean) => `${VARLIK.kok}kare-${durak}${dar ? "-dar" : ""}.webp`;
