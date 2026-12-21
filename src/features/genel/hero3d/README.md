# Açılış filmi

Ana sayfanın girişi. Başlık ile film aynı şeyi anlatır:

| Başlık | Film |
|---|---|
| Tek CV. | Aday CV'si gece göğünde açılır |
| Her ilana | İlanda aranan şart (Excel) CV'deki satırda fosforla işaretlenir |
| özel. | Sayfa gerçek uçak katlarıyla katlanır, gün doğarken yola çıkar; arkasından başka satırları işaretli sürümler gelir |

Sayfa kaydırıldıkça uçak bölümlerin boş kalan yanına uçar, güneş yükselir. Son bölümde uçak yeniden CV'ye açılır.

## Dosyalar

- `HeroBelge.tsx`: metin, düğmeler, filmin ve kaydırmanın yönetimi. Uçağın her bölümdeki yeri `DURAKLAR` dizisinde.
- `akis.ts`: filmin zaman akışı (kat açıları, uçuş yolu, işaretlenen satır).
- `kagit.ts`: sayfanın ağı ve katlanma geometrisi.
- `cizim.ts`, `golgeler.ts`: WebGL2 çizimi. Ek paket yok.
- `bulut.webp`: Blender'da render edilen bulut denizi (güneş ışığı, ortam ışığı, saydamlık; üst üste üç gri resim). Renkler `globals.css` değişkenlerinden gelir.
- `isik.webp`: Blender'da her kare için hesaplanan kâğıt ışığı.
- `cv.webp`: uçağın üstündeki örnek CV. Kaynağı `blender/cv.html`; tarayıcıda 1120×1584 boyutunda açılıp ekran görüntüsü alınır. İşaretlenen satırın yeri değişirse `akis.ts` içindeki `SATIRLAR` da güncellenir.
- `durgun.webp`, `durgun-dikey.webp`: "hareketi azalt" açıkken ya da WebGL2 yokken gösterilen son kare.

## Blender dosyalarını yeniden üretmek

Blender 5.3 Python paketi (`pip install bpy`), `numpy` ve `opencv-contrib-python` gerekir. Bu klasörde:

```bash
python3 blender/bulut.py 1920 1080 24 /tmp/bulut 0.95        # iki resim: güneş ve ortam
python3 blender/paketle.py bulut /tmp/bulut-gunes.png /tmp/bulut-ortam.png bulut.webp

mkdir -p /tmp/isik
node blender/kareler.mjs /tmp/isik                            # katlanma kareleri
python3 blender/isik.py /tmp/isik /tmp/isik/isik.npy 96       # her karenin ışığı
python3 blender/paketle.py isik /tmp/isik/isik.npy isik.webp
```

`akis.ts` içindeki dönüş açıları, kat zamanları ya da `kagit.ts` değişirse `isik.webp` yeniden üretilmelidir. Yalnızca konum (`x`, `y`, `z`) ve boy değişiklikleri ışığı etkilemez.

## Kurallar

- Sahne süstür (`aria-hidden`); bütün metin ve bağlantılar HTML'dir.
- Sağ alttaki düğme filmi geçer, sonra hareketi durdurur. Sekme arkadayken ve kart ekranı kaplarken çizim yapılmaz.
- Fosfor yalnızca "CV satırı ilanın şartını karşılıyor" anlamında kullanılır.
