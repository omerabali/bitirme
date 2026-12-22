# Açılış sayfası

Hikâye tek cümle: **İşe giden yol CV'nden başlar.** Sayfa bir gün sürer:

1. **Gece.** Kamera CV'ye çok yakındadır. Kalem bir satırı işaretler, satır ışıldar, ışık sayfadan taşıp yola dönüşür.
2. **Işıklar yanar.** Kamera yolla birlikte geri çekilir; yolun ulaştığı her iş yeri sayfadan yükselir ve ışığı yanar.
3. **Gün doğar.** Sahne gündüze döner, meslek etiketleri ve ilan kartı gelir. Kaydırınca mezun aynı yolda dört durağı geçer.
4. **Akşam olur.** Son sahnede güneş batar; mezun ışığı yanan kapıda karşılanır.

## Dosyalar

| Dosya | İş |
|---|---|
| `Giris.tsx` | İlk ekran: başlık, meslek etiketleri, ilan kartı, düğmeler (günün saati, durdur, yeniden izle, geç) |
| `GirisSahnesi.tsx` | Film, saat geçişi, derinlik (fareyle yatan binalar), seçilen iş yerinin tepkisi. Süreler dosyanın başında |
| `kamera.ts` | Kameranın pozları: "resmin şu noktası karenin şurasında, bu kadar yakın". Geniş ve dar ekran ayrı |
| `saat.ts` | 0 gece · 0.5 gün doğumu/batımı · 1 gündüz; girişte ve son sahnede ortak |
| `Duraklar.tsx` | "Nasıl çalışır": yolun çizimi, mezunun yürüyüşü, dört durak |
| `Eslesme.tsx` | "Mesleğini seç": CV satırı ile ilan şartını bağlayan örnek |
| `Bolumler.tsx` | Özellikler, işverenler, güven, SSS, son sahne (`Varis`) |
| `veri.ts` | Örnek meslekler, CV satırları, ilan şartları. Hepsi "(örnek)" |
| `yurutme.ts` | Giriş sahnesi ile yürüyüş arasındaki haberleşme |
| `gorsel/` | Resimler ve katmanlar; ölçüler `gorsel/index.ts` içinde |

## Film nasıl çalışıyor

Video dosyası yoktur. Aynı sahnenin gece, gün doğumu ve gündüz resimleri piksel piksel örtüşür; üstlerinden kesilen katmanlar tarayıcıda oynar.

- Kamera yalnızca `transform` kullanır. Yazılar (başlık, işaretli satır, etiketler, kart) gerçek HTML'dir.
- Gece ile gündüz, gün doğumu resmi tam görünürken altta yer değiştirir (`data-vakit`). Yazıların rengi ayrı bir işaretle döner (`data-isik`).
- Binaların arkasındaki zemin resimlerinde iç kenarlar kapatılmıştır; bina yatınca altından eski hâli görünmez.
- Şu durumlarda film oynamaz ya da hızla sonuna gider: "hareketi azalt" açık, resimlerden biri gelmedi, ilk 700 ms'de 12 kareden az çizilebildi, kullanıcı kaydırdı ya da "Geç"e bastı. JavaScript kapalıysa ışıkları yanmış gece sahnesi durur.

## Görseller

Higgsfield'da üretildi (Seedream 5.5 ve Nano Banana 3), sonra sayfa rengine eşitlenip kesildi:

- `mahalle-*`, `safak-*`, `gece-mahalle-*`: bütün sahnenin üç saati, 2720×1536. `safak-*` iki yandan 160 piksel daha geniştir. `gece-cv-*`: filmin ilk karesi, boş CV.
- `bina-*` ve `gece-<iş yeri>`: iş yerlerinin gündüz ve gece katmanları. `gece-yol`, `kalem`: filmin parçaları. `kisi-*`: kendi başına kıpırdayan çalışanlar ve vincin yükü.
- `yer-*`: meslek sekmelerindeki tekil iş yerleri. `adim-*`: durakların yanındaki nesneler. `yuruyen`: mezunun dört karelik yürüyüşü.
- `varis-*`, `varis-aksam-*`, `varis-gece-*`: son sahnenin üç saati.

## Değiştirirken

- **Yeni meslek:** `veri.ts`'e satır ekle. Girişteki etiket için iş yerinin resimde olması gerekir (`Giris.tsx` → `YER`, `YOL`); resimde yoksa mesleği yalnızca `Eslesme.tsx`'te göster.
- **Ana resim değişirse** üç saat birlikte yenilenmeli, katmanlar yeniden kesilmeli, `gorsel/index.ts` ile `YER`, `YOL`, `ANA`, `KOL`, `RESIM_YOLU` koordinatları güncellenmeli.
- **Gökyüzü renkleri** resimlerin zemin rengidir (gece `#0E1B29`, gündüz `#F4F6F8`); biri değişirse öbürü de değişmeli.
- **Fosfor sarısı** yalnızca "CV satırı ilan şartını karşılıyor" ve ondan çıkan yol için kullanılır (`DESIGN.md`).
