---
world: murekkep-ve-kagit
modes: { landing: persuade, panels: operate }
---

# ProofCV · görsel dil: "Mürekkep ve kâğıt"

**Bu kimlik sabittir.** Ekip bu görünümü seçti. Tasarım işleri yeni bir görsel dünya kurmaz, kimliği değiştirmez; yalnızca bu kimlik içinde iyileştirme yapar (impeccable'da "refinement preserves"). Renk, yazı tipi veya genel düzen değişikliği ancak ekip açıkça isterse yapılır.

## Fikir
CV bir belge, arayüz o belgenin üstünde çalışan bir masa. Fosfor sarısı, eşleşen satırı işaretleyen kalemdir; yalnızca "CV ile ilan buluştu" anlamında kullanılır.

## Renk (`src/app/globals.css`)
- `kagit` #F4F6F8 zemin, `yuzey` #FFFFFF kart, `murekkep` #13232E metin, `soluk` #5A6B78 ikincil metin, `cizgi` #D9E0E6 çizgi.
- `petrol` #1F4E5F birincil eylem ve seçili durum; `petrol-koyu` hover.
- `fosfor` #FFE15A eşleşme vurgusu.
- `uyum` #2E7D57 (CV'de var, olumlu), `eksik` #B5531E (bilgi eksik, uyarı). Her birinin `-acik` ve `-cizgi` tonu var.

## Yazı
- Başlık: Bricolage Grotesque. Gövde: Instrument Sans. Küçük etiketler: JetBrains Mono.

## Düzen
- Panellerde 240 px yan menü, içerik en fazla 1200 px. Kartlar `rounded-xl`, kenarlık `cizgi`.
- Ortak parçalar `src/components/ui.tsx`, `kit.tsx`, `motion.tsx`; ayrıntı `docs/TASARIM.md`.

## Açılış sayfası
Tek yer, tek gece: "CV'ni akşam kur, sabah başvur." Aynı 3B mahalle her saatte aynı malzemedendir: beyaz maket, arduvaz mavisi gölge. Yalnız ışık döner; akşam ile sabah birbirinin aynası, gece ikisinin arasındadır. Kamera meydandaki CV'den başlar, geceyi caddede geçirir, sabah aynı yoldan meydana döner. Taşıyıcı öğe sarı satırdır: CV'de boyanır, gece yanar, sabah yola dönüşür, sayfanın sonuna kadar iner. Yazılar her durakta aynı yerden başlar (geniş ekranda sol üst, telefonda sahnenin altı); renkleri sahnenin ışığını izler. Kart, düğme, alan ve iğneler her saatte aynı beyaz kâğıttandır. Sarı yalnızca "CV satırı ilan şartını karşılıyor" ve o satırdan çıkan yol için kullanılır. Kâğıttaki CV altı meslek arasında döner, hiçbiri öne çıkmaz. Açılışta "(örnek)" etiketi yoktur, altbilgide tek satır "Kişiler ve ilanlar temsilîdir." durur; uydurma kurum adı kullanılmaz. Ayrıntı: `src/features/genel/acilis/README.md`.
