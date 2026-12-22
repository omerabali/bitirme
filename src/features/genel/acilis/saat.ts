// Sayfanın saati: 0 gece · 0.5 gün doğumu ya da batımı · 1 gündüz.
// Aynı sahnenin gece ve gündüz resimleri üst üste durur; aradaki gün doğumu resmi tam görünürken altta yer değiştirirler.

export const sinir = (a: number, x: number, b: number) => Math.min(b, Math.max(a, x));
export const yumusak = (x: number) => x * x * (3 - 2 * x);

/** Gün doğumunun (ya da batımının) o saatteki payı */
export const safakPayi = (saat: number) => yumusak(1 - Math.abs(2 * saat - 1));

export function saatiIsle(bolum: HTMLElement, saat: number) {
  const pay = safakPayi(saat).toFixed(3);
  bolum.querySelectorAll<HTMLElement>("[data-safak]").forEach((el) => (el.style.opacity = pay));
  bolum.dataset.vakit = saat < 0.5 ? "gece" : "gunduz";
}
