# ProofCV tasarım rehberi

Üç kişi ayrı ekranlar yapıyor ama ürün **tek bir site** gibi görünmeli. Bu kurallar herkes için geçerli. Hazır parçaların listesi aşağıda.

## Fikir
CV bir belge, arayüz o belgenin üzerinde çalışılan sakin bir masa. Arka plan açık kâğıt (`kagit`), kartlar beyaz (`yuzey`), metin koyu mürekkep (`murekkep`). Ana renk petrol mavisi (`petrol`). Yeşil (`uyum`) karşılanan şart, turuncu (`eksik`) eksik bilgi.

**Fosfor sarısı (`fosfor`)**: panel ekranlarında (aday, işveren) yalnızca CV ile ilan buluştuğunda eşleşen metnin altında kullanılır (`.fosfor` sınıfı). Tanıtım sayfalarında (açılış, giriş/kayıt, kısa sorular, plan) ayrıca başlıktaki vurgulu kelimede ve dikkat çekilecek tek bir öğede (rozet, ikon kutusu, öne çıkan düğme) vurgu rengi olarak kullanılabilir.

**Açık zeminler** (rozet ve bilgi kutuları): `uyum-acik`, `uyum-cizgi`, `eksik-acik`, `eksik-cizgi`, `petrol-acik`, `petrol-cizgi`, `fosfor-acik`, `fosfor-cizgi`. Köşeli parantezli renk kodu (`bg-[#…]`) yazma, bu token’ları kullan.

## Yazı
- Başlıklar `font-display`, kalın. Sayfa başlığı 28–30 px, kart başlığı 16–18 px.
- Metin `font-sans`, 14–15 px. İkincil metin `text-soluk`.
- Küçük etiketler `font-mono`, 11 px, büyük harf.
- Metinler Türkçe, cümle düzeninde (yalnızca ilk harf büyük). Düğmeler ne yaptığını söyler: “Yayımla”, “Kaydet”, “Ücretsiz devam et”.

## Düzen
- Panel sayfaları: masaüstünde solda **240 px yan menü** (`SideLink`), sağda içerik; içerik en fazla 1200 px. 1024 px altında yan menü gizlenir, üstte menü düğmesi veya altta sekme çubuğu.
- Her sayfa `PageHeader` ile başlar (başlık + kısa açıklama + sağda eylem düğmeleri).
- Boşluklar 4’ün katları: kart içi 20 px (`p-5`), kartlar arası 16–24 px (`gap-4`/`gap-6`).
- Köşeler: kart `rounded-xl`, düğme/girdi `rounded-lg`, rozet `rounded-md`, avatar ve chip yuvarlak.
- Gölge yalnızca hover’da ve açılır menülerde; normal durumda kartlar ince kenarlıkla (`border-cizgi`) ayrılır.

## Hazır parçalar (önce bunları kullan)
- `@/components/ui` → `Button`, `ButtonLink`, `Card`, `Badge`, `Field`, `inputCls`, `Chip`, `Logo`, `Mono`
- `@/components/kit` → `PageHeader`, `StatCard`, `SectionCard`, `EmptyState`, `Avatar`, `Skeleton`, `SideLink`, `hoverKart`
- `@/components/motion` → `FadeIn`, `Stagger` + `StaggerItem`, `CountUp`, `ScoreRing`, `ProgressBar`, `EASE`, `DUR`
- İkonlar `lucide-react`, 16–20 px, çizgi kalınlığı varsayılan.

Burada olmayan bir parça lazımsa kendi `src/features/<alanın>/` klasörüne yaz. Üç panelde birden lazım olacaksa Ömer’e söyle, ortak parçaya eklensin.

## Hareket
- Sayfa girişi: `FadeIn` (0,35 sn). Listeler ve kart ızgaraları: `Stagger` + `StaggerItem`.
- Sayılar `CountUp`, puanlar `ScoreRing` / `ProgressBar` ile dolar.
- Sekme, adım ve açılır içerik geçişleri `AnimatePresence` ile; süre 0,2–0,35 sn, eğri `EASE`. Daha uzun ve zıplayan animasyon yok.
- Tıklanabilir her kart `hoverKart` sınıfını alır; düğmeler ve bağlantıların hover rengi zaten var.
- Hepsi “hareketi azalt” ayarına uyar; kendi yazdığın animasyonda `useReducedMotion` kullan.

## Durumlar
- **Boş:** `EmptyState` — ne olmadığını ve ne yapılacağını söyler (“Henüz ilanın yok. İlk ilanını oluştur.”).
- **Yükleniyor:** `Skeleton` ile 300–800 ms’lik iskelet (örnek veriyle bile, gerçek ürün hissi için).
- **Hata/uyarı:** turuncu kenarlı kutu, ne olduğunu ve nasıl düzeleceğini söyler; özür dilemez.

## Erişilebilirlik ve mobil
- Her etkileşimli öğe klavyeyle ulaşılabilir, odak halkası görünür (global stil hazır).
- İkon tek başına düğmeyse `aria-label` ver.
- 390 px genişlikte yatay kaydırma olmamalı; tablolar mobilde kart listesine dönüşür veya kendi içinde kayar.

## Yapma
- Yeni renk, yeni font, emoji ikon ekleme. Panel ekranlarında gradyan arka plan kullanma; yalnızca açılış, giriş/kayıt, kısa sorular ve plan sayfalarında köşeden gelen çok hafif fosfor/petrol ışığı (radial gradyan) olabilir.
- Tarayıcı penceresi çizimindeki üç renkli nokta tek istisnadır.
- Gerçek kişi, kurum veya marka adı kullanma; örnek veriler “(örnek)” etiketli.
- Ortak dosyaları (`src/lib`, `src/components`, `src/data`, `globals.css`, `layout.tsx`, `package.json`) değiştirme.
