# ProofCV tasarım rehberi

Görsel dilin tam tanımı kök dizindeki `DESIGN.md`'de, ürün bağlamı `PRODUCT.md`'de. Bu dosya ekip için kısa uygulama rehberidir. Tasarım işinde `.claude/skills/` altındaki `impeccable`, `taste-skill` ve Emil Kowalski skill'leri kullanılır (bkz. `.claude/skills/README.md`).

## Fikir: optik form
Herkesin ezbere bildiği cevap kâğıdı. Kâğıdın basılı yapısı form gülü, adayın işaretleri kurşun kalem grisidir. İlan soru sorar; CV'deki bir satır şartı kanıtlıyorsa daire dolar, bilgi eksikse boş kalır. Ana cümle: "İlan sorar, CV'n cevaplar."

## Renk
- Zemin `kagit`, yaprak `yuzey`, metin ve birincil düğme `murekkep`/`kursun`, ikincil metin `soluk`.
- Gül: `form` (yapı, boş daire, odak halkası), `form-murekkep` (küçük gül metin), `form-acik`/`form-cizgi` (aday rayı, tablo başlığı, ayırıcı).
- `isaret`: CV satırının ilan şartıyla buluştuğu yer.
- Durumlar: `uyum` (yeşil), `eksik` (amber, eksik bilgi), `hata` (kırmızı, hata mesajı). Her birinin `-acik` ve `-cizgi` tonu var.

## Yazı
- Başlık: Archivo, dar ve kalın (`font-display`). Gövde ve sayılar: IBM Plex Sans; sayılar `tabular-nums`.
- Başlığın üstüne küçük etiket konmaz. Bağlam gerekiyorsa `PageHeader`'ın `meta` alanına, başlığın altına yazılır.
- Eş aralıklı yazı tipi kullanılmaz.

## Düzen
- Aday paneli: solda gül ray (248 px), işveren paneli: solda kurşun ray (256 px); ikisinde de kenarda zamanlama işaretleri. İçerik en fazla 1200 px.
- Her sayfa `PageHeader` ile başlar (alt çizgisi gül).
- Sayılar kart ızgarasıyla değil `FormKutulari` ile gösterilir.
- Köşeler: düğme ve giriş 6 px, kart 10 px, büyük yaprak 12 px.

## Hazır parçalar (önce bunları kullan)
- `@/components/ui` → `Button`, `ButtonLink`, `Card`, `Badge`, `Field`, `Notice`, `inputCls`, `Chip`, `Logo`, `Mono` (küçük gül etiket)
- `@/components/kit` → `PageHeader`, `FormKutulari`, `SectionCard`, `EmptyState`, `Avatar`, `Skeleton`, `SideLink`, `CevapSirasi`, `SartListesi`, `hoverKart`
- `@/components/motion` → `Isaret` (imza daire), `FadeIn`, `Stagger` + `StaggerItem`, `ScoreRing`, `ProgressBar`, `CountUp` (yalnızca biçim), `EASE`, `DUR`, `MotionRoot`
- İkonlar `lucide-react`, 16–20 px.

Burada olmayan bir parça lazımsa kendi `src/features/<alanın>/` klasörüne yaz. Üç panelde birden lazım olacaksa Ömer'e söyle, ortak parçaya eklensin.

## Hareket
- Sayfa başına tek hareket anı: işaret dairesinin dolması. Sıralı dolmalarda daireler arası 40–100 ms gecikme.
- Sayfa girişi `FadeIn` (0,35 sn), sekme ve açılır içerik `AnimatePresence` (0,2–0,35 sn, eğri `EASE`). Zıplama yok.
- Sayaç animasyonu, kaydırınca beliren kartlar ve her bölüme aynı giriş efekti kullanılmaz.
- "Hareketi azalt" ayarı kökteki `MotionRoot` ile uygulanır. Render sırasında `useReducedMotion` ile farklı içerik çizme (sunucu ve istemci uyuşmaz).

## Durumlar
- **Boş:** `EmptyState`, ne olmadığını ve ne yapılacağını söyler.
- **Yükleniyor:** `Skeleton`.
- **Hata:** `Notice tone="hata"` veya `role="alert"` + `text-hata`; ne olduğunu ve nasıl düzeleceğini söyler, özür dilemez.
- **Eksik bilgi:** amber (`eksik`), hata değildir.

## Erişilebilirlik ve mobil
- Her etkileşimli öğe klavyeyle ulaşılabilir; odak halkası gül ve görünür.
- Daireler dekoratiftir (`aria-hidden`); anlamı yanındaki metin veya `sr-only` taşır.
- 390 px genişlikte yatay kaydırma olmamalı.

## Yapma
- Yeni renk veya font ekleme, emoji ikon, degrade metin, cam efekti, tek kenarda renkli şerit, sert ofsetli gölge.
- Gerçek kişi, kurum veya marka adı; sahte istatistik veya kullanıcı yorumu. Örnek veriler "(örnek)" etiketli.
- Ortak dosyaları (`src/lib`, `src/components`, `src/data`, `globals.css`, `layout.tsx`, `package.json`) değiştirme.
