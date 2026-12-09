---
world: optik-form
modes: { landing: persuade, panels: operate }
---

# ProofCV · görsel dil: "Optik form"

Her mezunun ezbere bildiği cevap kâğıdı. Kâğıdın basılı yapısı (çizgiler, kutular, boş daireler) **form gülü**, adayın kendi işaretleri **kurşun kalem grisidir**. İlan soru sorar; CV'deki bir satır o şartı kanıtlıyorsa daire kurşunla dolar, bilgi eksikse boş kalır.

Panellerde dünya yalnızca dört şey verir: yazı, renk, yoğunluk ve imza hareketi. Gezinme, düğmeler, tablolar ve formlar her zaman bildik web bileşenleridir; optik formun kostümü giyilmez.

## Renk (`src/app/globals.css`)

| Token | Değer | Görev |
|---|---|---|
| `kagit` | #F5F4F7 | Zemin |
| `yuzey` | #FFFFFF | Yaprak (kart, panel) |
| `murekkep` / `kursun` | #1E1D24 | Metin, birincil eylem, dolu işaret |
| `soluk` | #5F5D6B | İkincil metin (beyazda 6.4:1) |
| `form` | #D23C64 | Basılı yapı: boş daire, çizgiler, zamanlama işaretleri, odak halkası. Metinde yalnızca büyük boyutta |
| `form-murekkep` | #A8234A | Gül renkli küçük metin (etiket, kutu başlığı; 7:1) |
| `form-acik` / `form-cizgi` | #FCEBF0 / #F2BFCD | Aday yan menüsü, tablo başlıkları, ayırıcılar |
| `isaret` | #F7C6D3 | CV satırının ilan şartıyla buluştuğu yer; seçim rengi |
| `uyum` / `eksik` / `hata` | #1B7A4B / #94560A / #B3261E | Durumlar; her biri açık zemin ve çizgi tonuyla |

Aday paneli gül rayıyla, işveren paneli kurşun rayıyla açılır: iki taraf ilk bakışta ayrılır.

## Yazı
- **Archivo** (değişken, dar: `font-stretch` %76–82) başlıklar için. Kalın ve sıkı; büyük başlıklar `font-black`, `tracking` en fazla -0.035em.
- **IBM Plex Sans** gövde, etiket ve sayılar. Sayılar her yerde `tabular-nums`.
- Eş aralıklı yazı yok. Başlığın üstüne etiket (eyebrow) konmaz; bağlam başlığın altına `meta` olarak gelir.

## İmza: işaret dairesi
`Isaret` (`src/components/motion.tsx`). Boşken gül halka, dolunca içten dışa kurşunla dolar (320 ms, üstel yavaşlama). Kullanıldığı yerler:
- ilan şartları (`SartListesi`, `src/components/kit.tsx`),
- başvuru aşamaları A–E (`CevapSirasi`, aday takibi, işveren aşama yönetimi),
- yan menüde seçili sayfa, seçim çipleri, kısa soru seçenekleri ve ilerleme, ilan sihirbazı adımları.
Sayfa başına tek bir hareket anı: dairenin dolması. Sayaç animasyonu, her bölüme aynı giriş efekti veya kaydırınca beliren kartlar yok.

## Biçim
- Köşe: düğme ve giriş 6px, kart 10px, büyük yaprak 12px. Hap şekli yalnızca seçim çipleri ve sekmeler için.
- Gölge yalnızca ofsetli ve yumuşak; sıfır ofsetli renkli hale yok.
- İstatistikler kart ızgarası değil `FormKutulari`: formun kimlik kutuları gibi ortak çizgili etiketli kutular.
- Tek kenarda renkli şerit, degrade metin, cam efekti, emoji ikon yok.
- Tarayıcı yüzeyleri temalı: seçim, imleç, kaydırma çubuğu, odak halkası, alt çizgi ofseti.

## Açılış sayfası (Persuade)
Hero: "İlan sorar, CV'n cevaplar." + kendi kendine oynayan cevap kâğıdı (`CevapKagidi`). Ardından dört adım, başvuru takibi (gül bant), işverenler (kurşun bant), üç kural, SSS, son çağrı. Tüm örnek veri "(örnek)" etiketli.
