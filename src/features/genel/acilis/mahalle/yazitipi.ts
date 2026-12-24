// Kâğıttaki yazılar sayfanın kendi yazı tipleriyle çizilir (src/app/layout.tsx).
export const BASLIK = '"Bricolage Grotesque Variable", sans-serif';
export const GOVDE = '"Instrument Sans Variable", sans-serif';
export const yazitipiBekle = () => Promise.all([document.fonts.load(`800 112px ${BASLIK}`, "Çığ"), document.fonts.load(`600 46px ${GOVDE}`, "Çığ"), document.fonts.load(`700 46px ${GOVDE}`, "Çığ"), document.fonts.load(`500 46px ${GOVDE}`, "Çığ")]).catch(() => undefined);
