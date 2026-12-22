# Açılış sayfası

Hikâye tek cümle: **İşe giden yol CV'nden başlar.** Kalem CV'deki satırı işaretler, işaret yola dönüşür, yol her meslekten iş yerine çıkar. Sayfayı kaydırınca mezun aynı yolda yürür, dört durağı geçer, en sonda bir iş yerinin kapısında karşılanır.

## Dosyalar

| Dosya | İş |
|---|---|
| `Giris.tsx` | İlk ekran: başlık, meslek etiketleri, ilan kartı, durdur/yeniden izle |
| `GirisSahnesi.tsx` | Giriş canlandırması (yaklaşık 4 saniye). Süreler dosyanın başındaki sabitlerde |
| `Duraklar.tsx` | "Nasıl çalışır": yolun çizimi, mezunun yürüyüşü, dört durak |
| `Eslesme.tsx` | "Mesleğini seç": CV satırı ile ilan şartını bağlayan örnek |
| `Bolumler.tsx` | Özellikler, işverenler, güven, SSS, son sahne |
| `veri.ts` | Örnek meslekler, CV satırları, ilan şartları. Hepsi "(örnek)" |
| `yurutme.ts` | Giriş sahnesi ile yürüyüş arasındaki haberleşme |
| `gorsel/` | Resimler ve katmanlar; ölçüler `gorsel/index.ts` içinde |

## Görseller

Higgsfield'da üretildi (Seedream 5.5 ve Nano Banana 3), sonra sayfa rengine eşitlenip kesildi:

- `mahalle-*`: bütün sahne, 2720×1536. `cv-*`: aynı sahnenin boş CV hâli. İkisi piksel piksel örtüşür.
- `bina-*`, `yol`, `bos`, `kalem`: aynı resimden kesilen katmanlar. Giriş canlandırması bunlardan kurulur, video dosyası yoktur.
- `yer-*`: meslek sekmelerindeki tekil iş yerleri. `adim-*`: durakların yanındaki nesneler.
- `yuruyen`: mezunun dört karelik yürüyüşü (yan yana). `varis-*`: son sahne.

Resmin üstündeki her şey (etiketler, kart, işaretli satırdaki yazı) HTML'dir; metin değişince resim değişmez.

## Değiştirirken

- **Yeni meslek:** `veri.ts`'e satır ekle. Girişteki etiket için iş yerinin resimde olması gerekir (`Giris.tsx` → `YER`, `YOL`); resimde yoksa mesleği yalnızca `Eslesme.tsx`'te göster.
- **Ana resim değişirse** katmanlar yeniden kesilmeli, `gorsel/index.ts` ile `YER`, `YOL`, `ANA`, `KOL`, `RESIM_YOLU` koordinatları güncellenmeli.
- **Fosfor sarısı** yalnızca "CV satırı ilan şartını karşılıyor" ve ondan çıkan yol için kullanılır (`DESIGN.md`).
- "Hareketi azalt" açıkken canlandırma oynamaz, son kare görünür. Resimlerden biri yüklenmezse de öyle.
