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
Tek hikâye: "İşe giden yol CV'nden başlar." Sayfa bir gün sürer: gece mürekkep, gündüz kâğıt, ışık fosfor. Gece CV'de işaretlenen satır ışıldayıp yola dönüşür, yolun ulaştığı her iş yerinin ışığı yanar, gün doğar; yol sayfa boyunca dört duraktan geçer, akşam olurken bir iş yerinin ışıklı kapısında biter. Gece zemini `#0E1B29`; gecede yazılar beyaz, ana düğme beyaz zeminli olur. Koyu zemin yalnızca bu iki sahnede ve altbilgide kullanılır, panellerde kullanılmaz. Yüzen menü, tek ana düğme ("Ücretsiz başla"), meslek seçilen eşleşme örneği, özellikler, işverenler, güven, SSS. Örnek veriler "(örnek)" etiketli. Ayrıntı: `src/features/genel/acilis/README.md`.
