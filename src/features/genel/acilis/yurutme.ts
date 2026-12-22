// Mezun figürü giriş resminde yola çıkar, sayfa kaydırıldıkça dört durak boyunca yürür.
// Giriş sahnesi (GirisSahnesi) zamanı gelince haber verir; yürüyüşü yolun sahibi (Duraklar) çizer.
type Haber = number | null;
const dinleyenler = new Set<(sure: Haber) => void>();
let son: Haber | undefined;

/** sure > 0: satırın başından yerine yürür · 0: doğrudan yerinde durur · null: gizlenir */
export function mezunYurut(sure: Haber) {
  son = sure;
  dinleyenler.forEach((fn) => fn(sure));
}

/** Dinleyici sonradan bağlanırsa son haberi hemen alır */
export function mezunDinle(fn: (sure: Haber) => void) {
  dinleyenler.add(fn);
  if (son !== undefined) fn(son);
  return () => {
    dinleyenler.delete(fn);
  };
}
