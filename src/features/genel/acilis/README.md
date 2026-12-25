# Açılış sayfası

Tek yer, tek gece: **CV'ni akşam kur, sabah başvur.** Sayfa üç ayrı bölüm değildir; aynı meydan, aynı cadde ve aynı insanlar baştan sona ekrandadır. Değişen ışık, ilerleyen kameradır.

1. **Akşam.** Meydanda ayakta duran boş kâğıda ustalar CV'yi kurar: önce kim olduğun, sonra ne yaptığın. İlanın şartını karşılayan satır sarıya boyanır. Kâğıt kendi ekseninde dönerek meslekten mesleğe geçer; ziyaretçi birini seçerse onda kalır.
2. **Gece.** Işıklar söner, sarı satır yanar. Çizgi kâğıttan caddeye iner, geçtiği yerde altı iş yerinin ışığı yanar.
3. **Sabah.** Aynı çizgi yola boyanmıştır. Kamera aynı caddeden meydana döner, üç ayrı mesleğin kapısında durur: eşleşme, eksik şart, ilana özel sürüm.
4. **Meydan.** Kâğıt yine boştur, bu kez sıra ziyaretçidedir. Yol sahneden çıkıp sayfada sürer: işverenin kapısı, sorular, altbilgi.

## Dosyalar

| Dosya | İş |
|---|---|
| `../Landing.tsx` | Sayfanın iskeleti: oturuma göre değişen üst satır, hikâye, devamı, altbilgi |
| `Hikaye.tsx` | On bir durağın yazıları, meslek seçimi, saat çubuğu. Hepsi gerçek HTML |
| `Kartlar.tsx` | Üç kart: eşleşme, eksik şart (ekle / yok / geri al), ana CV ile ilana özel sürüm |
| `Devami.tsx` | Sayfada süren yol, işveren kapısı, sık sorulanlar (`src/mocks/genel.ts` → `FAQ`) |
| `yol.ts` | Kaydırma planı: durakların boyu, saati, gün bölümleri. Testi `yol.test.ts` |
| `sahneleme.ts` | Kaydırmayı sahneye çevirir; yazıları açar, saati işler, kendi oynatır |
| `Portre.tsx` | Mahallelinin yüzü: kuklaların kendi portresi (`portre.webp`, yan yana sekiz yüz) |
| `veri.ts` | Altı kişi, CV satırları, ilan şartları, başvurular ve mesleklerin sırası |
| `varlik.ts` | Modellerin ve hazır karelerin adresi (`public/acilis`) |
| `mahalle/` | 3B sahne (three.js) |

### `mahalle/`

| Dosya | İş |
|---|---|
| `index.ts` | Yükler, her karede ışığı, çizgiyi, yolcuları ve kamerayı kurar |
| `isik.ts` | Günün saatleri (akşam, alaca, gece, şafak, sabah) ve ortak ışık hesabı |
| `malzeme.ts` | Yüzeyler: ışığı pişirilmiş maket, ışığı canlı meydan, sarı çizgi, gökyüzü |
| `kamera.ts` | Durakların kamera pozları; dar ekranda uzaklık sahnenin sığacağı ene göre bulunur |
| `yollar.ts` | Mahallenin planı: cadde, ara sokaklar, arsalar, yol eğrileri |
| `sokak.ts`, `isyeri.ts` | Evler, ağaçlar, arabalar, kaldırımdakiler; altı iş yeri ve çatıları |
| `meydan.ts`, `kagit.ts`, `kukla.ts` | Ustaların ne zaman nerede olduğu, kâğıt ve satırlar, kuklaların duruşu |
| `maket.ts`, `yazitipi.ts` | Model paketini okur; kâğıttaki yazı tipleri |

## Nasıl çalışıyor

- **Video yoktur.** Sahne tarayıcıda çizilir. Her şey tek bir sayıya, `konum`a (0 … 10) bağlıdır; sayfa geri kaydırılınca kurulum, gece ve yol da geri sarar.
- **Aynı mahalle üç kez görünür, üç kez modellenmez.** Evlerin ışığı Blender'da bir kez pişirildi; gölgelendirici onu saatin rengine çevirir. Malzeme ve gölge her saatte aynıdır (beyaz maket, arduvaz mavisi gölge), yalnız güneş değişir; akşam ile sabah birbirinin aynasıdır. Gün batarken gölge yerden çatılara tırmanır, sabah ışık ufuktan gelir.
- **CV'deki yazılar gerçek cümlelerdir.** Kâğıttaki kişinin satırları tuvale çizilip kâğıda konur; sarı satır her zaman ilanın ilk şartını karşılayan satırdır.
- **Yükleme.** İlk ekranda hazır kare (`kare-0.webp`) durur, sahne hazır olunca yerini alır. İş yerleri en son iner. Kart yetişmezse sahne kendiliğinden daha az nokta çizer.
- **3B açılamazsa** duraklar hazır karelerle (`kare-0 … 10`, telefon için `-dar`) gösterilir. "Hareketi azalt" açıksa sahne duraktan durağa geçer, arada oynamaz.

## Değiştirirken

- **Metin, kişi, ilan:** `Hikaye.tsx` ve `veri.ts`. `npm test` satırların şartlarla tuttuğunu denetler. CV'ye satır uydurulmaz: her sarı satır kişinin CV'sinde olmalıdır.
- **Meslek dengesi:** sıra tek yerdedir (`veri.ts` → `SECENEKLER`). Hiçbir meslek başlıkta ya da birden çok durakta öne çıkmaz; dönüş süreleri `Hikaye.tsx` → `DONUS`.
- **Temsilî içerik:** ekranda "(örnek)" yazmaz, altbilgide tek satır vardır: "Kişiler ve ilanlar temsilîdir." Bu yüzden uydurma kurum adı, puan ya da kullanıcı sayısı konmaz.
- **Sarı** yalnız satır, yol ve yolun saatidir. Yeni model ya da düğme sarı olmaz.
- **Süre:** `yol.ts` → `BOYLAR` (kaydırma), `OKUMA` ve `GIDIS` (kendi oynarken saniye).
- **Kamera:** `mahalle/kamera.ts`. İlk durağın uzaklığı değişirse `acilis.module.css` → `.giris` içindeki `--yari` da değişmeli; başlık kâğıda göre hizalanır.
- **Sahne değişince** `public/acilis/kare-*.webp` dosyaları yeniden çekilmeli.
- **Modeller** Blender'da Python ile üretildi. `.bin` paketinde bir başlık (JSON) ve sıkıştırılmış köşeler vardır; biçimi `maket.ts` okur.
