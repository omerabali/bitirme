# Prompt — Kişi 3: işveren paneli

Sen bu projede deneyimli bir frontend geliştiricisi ve arayüz tasarımcısısın. Depo açık. Önce `README.md`, `docs/PLAN.md`, `src/app/globals.css`, `src/components/ui.tsx`, `src/components/shell.tsx`, `src/components/JobForm.tsx`, `src/lib/types.ts`, `src/lib/store.ts`, `src/lib/actions.ts`, `src/data/seed.ts` ve mevcut `src/app/isveren/` sayfalarını oku. Sonra işveren panelini aşağıdaki gibi genişlet ve sunuma hazır hâle getir.

**Yazabileceğin yerler (yalnızca bunlar):** `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts`. (`src/components/JobForm.tsx` ortak dosya; yeni formunu `src/features/isveren/` içinde yaz, eskisine dokunma.)

## Proje bağlamı (değiştirme, olduğu gibi kullan)

ProofCV, staj ve ilk iş arayanlar için Türkçe, iki taraflı bir CV ve ilan platformu. Aday CV’sini hazırlar, analiz alır, ona uyan ilanları gerekçesiyle görür, ilana özel CV sürümü hazırlar, başvurularını takip eder. İşveren ücretsiz ilan yayımlar ve başvuruları kendi panelinden yönetir. Her meslek için çalışır; demo örneği **Ankara’da ebelik stajı arayan Elif Kaya** (örnek kişi).

Bu çalışma **7 Aralık ön prototipi**: veritabanı ve yapay zekâ yok, her şey örnek veriyle çalışır ama gerçek bir ürün gibi görünmeli.

**Teknik yapı (depoda hazır):**
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Bu Next.js sürümü eğitim verindekinden yeni olabilir; şüphede `node_modules/next/dist/docs/` altındaki belgelere bak.
- Animasyon: `import { motion, AnimatePresence } from "motion/react"`. İkon: `lucide-react`.
- Tasarım token’ları `src/app/globals.css` içinde. Renk sınıfları: `murekkep` (metin), `soluk` (ikincil metin), `kagit` (arka plan), `yuzey` (kart), `cizgi` (kenarlık), `petrol` / `petrol-koyu` (ana renk), `fosfor` (sarı vurgu: yalnızca “CV ile ilan buluştu” anlamında), `uyum` (yeşil, karşılanan şart), `eksik` (turuncu, eksik bilgi). Fontlar: `font-display` (başlıklar), `font-sans` (metin), `font-mono` (küçük etiket). `.fosfor` sınıfı metnin altını sarı kalemle işaretler.
- Ortak bileşenler `src/components/ui.tsx`: `Button`, `ButtonLink`, `Card`, `Badge`, `Field`, `inputCls`, `Chip`, `Logo`, `Mono`. Sayfa çerçeveleri `src/components/shell.tsx`: `DemoBar`, `AppShell`, `PublicShell`.
- Veri: `import { useDemo, update } from "@/lib/store"`. `const { state, ready } = useDemo()` tüm veriyi verir (`state.jobs`, `state.companies`, `state.profile`, `state.cv`, `state.analysis`, `state.tracking`, `state.usage`, `state.lastMatch`). Değiştirmek için `update(s => islem(s, ...))`. Hazır işlemler `@/lib/actions`: `setProfile`, `choosePlan`, `runMatching`, `remainingRuns`, `planOf`, `newJobsSinceMatch`, `createJob`, `updateJob`, `setJobStatus`, `sampleJobDraft`, `saveJob`, `removeTracking`, `setTrackStatus`, `newId`. Tipler `@/lib/types`, etiketler `@/lib/labels` (`WORK_TYPE`, `WORK_MODE`, `JOB_STATUS`, `TRACK_STATUS`, `fmtDate`). Örnek veri `src/data/seed.ts` (15 ilan, 9 şirket, örnek CV ve analiz, planlar).
- `localStorage` aynı tarayıcıdaki sekmeler arasında paylaşılır: işveren sekmesinde yayımlanan ilan aday sekmesine anında düşer. Bu davranışı bozma.
- `useParams()` kullanan sayfada `page.tsx` bir `<Suspense>` sarmalayıcısıdır, asıl içerik `Client.tsx`’tedir (örnek: `src/app/aday/ilan/[id]/`). Veri okuyan sayfalar `"use client"` ile başlar.

**Ortak dosyalara dokunma:** `src/lib/*`, `src/data/seed.ts`, `src/components/*`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json`. Yeni bileşen gerekiyorsa kendi `src/features/<alanın>/` klasörüne yaz. Yeni paket gerekiyorsa ekleme, notu PR açıklamasına yaz.

**Tasarım çıtası:** JobStep.io gibi cilalı bir SaaS uygulaması seviyesinde ama kendi renk ve fontlarımızla, onu kopyalamadan.
- Her tıklanabilir öğede hover ve görünür klavye odağı.
- Sayfa girişinde yumuşak beliriş, listelerde sıralı (stagger) beliriş, sekme ve adım geçişlerinde `AnimatePresence`.
- Sayılarda sayaç, puanlarda dolan halka/bar animasyonu, kısa yükleniyor iskeletleri.
- Boş durumlarda ne yapılacağını söyleyen metin ve düğme.
- `prefers-reduced-motion` açıkken animasyonları kapat (`useReducedMotion`).
- 390 px mobilde taşma yok; masaüstünde yan menülü panel düzeni.
- Metinler Türkçe, sade, eylem bildiren düğmeler (“Yayımla”, “Kaydet”). Tüm kişi ve kurum adları uydurma ve “(örnek)” etiketli.

**Bitirince:** `npm run lint` ve `npm run build` hatasız geçmeli. Değişen dosyaları ve ekranların nasıl denendiğini kısaca listele.


## Senin ekranların

Önce `src/app/isveren/layout.tsx` ile işveren paneli düzenini kur: masaüstünde solda yan menü (Pano, İlanlarım, Yeni ilan, Başvurular, Şirket profili; ikonlu, aktif sayfa belirgin), üstte şirket adı (`state.companies` içinden `state.employerCompanyId`) ve “İlan yayımlamak ücretsiz” rozeti; mobilde açılır menü. Sayfalar artık `AppShell` yerine bu düzeni kullansın.

1. **Pano (`/isveren`)**: 4 istatistik kartı (aktif ilan, toplam başvuru, bu hafta görüntülenme, ortalama yanıt süresi — sayaç animasyonlu); ilan bazında başvuru sayıları için basit çubuk grafik (SVG veya div ile, paket ekleme); son başvurular listesi; hızlı eylem: “Yeni ilan oluştur”.
2. **İlanlarım (`/isveren/ilanlar`)**: şirketin ilanları (`state.jobs` içinde `companyId === state.employerCompanyId`); durum sekmeleri (Tümü, Yayında, Taslak, Kapalı) ve sayıları; her satırda başvuru sayısı, son güncelleme, eylem menüsü (Düzenle, Yayımla, Kapat — mevcut `setJobStatus`). Kapatmak başvuruları silmez.
3. **Yeni ilan (`/isveren/ilan/yeni`)**: 3 adımlı sihirbaz — 1 Temel bilgiler (pozisyon, sektör, şehir, çalışma türü ve biçimi), 2 Görevler ve şartlar (madde ekle/sil listeleri, son başvuru tarihi), 3 Önizleme (adayın göreceği kart) → Yayımla / Taslak kaydet. Üstte ilerleme göstergesi, adımlar arası kayarak geçiş, zorunlu alan uyarıları. “Örnek ilanı doldur” düğmesi (`sampleJobDraft`). Kayıt mevcut `createJob` ile; yayımlanan ilan aday sekmesine anında düşmeli — bu demo için kritik.
4. **İlan düzenle (`/isveren/ilan/[id]`)**: aynı sihirbaz, mevcut ilanla dolu; `updateJob` ile kaydet.
5. **Başvurular (`/isveren/basvurular`)**: ilan seçici; aşama sekmeleri (Yeni, İncelemede, Mülakat, Sonuçlandı); aday kartları: baş harfli avatar, ad, okul ve bölüm, eşleşme gerekçesi cümlesi, zorunlu şartlarda ✓/? rozetleri, gönderilen CV sürümü adı, başvuru tarihi. Kart → aday detayı.
6. **Aday detayı (`/isveren/basvurular/[id]`)**: solda gönderilen CV sürümünün A4 kâğıdı görünümünde önizlemesi, sağda durum değiştirme, not ekleme (yalnızca bu oturumda), mülakat tarihi seçimi. Üstte “İşveren yalnızca adayın bu ilana gönderdiği sürümü görür” notu.
7. **Şirket profili (`/isveren/sirket`)**: logo yerine baş harf, ad, sektör, şehir, kısa tanıtım, web adresi; kaydet (bu oturumda).

`src/mocks/isveren.ts` içinde başvuranları tanımla: 8–10 örnek aday (uydurma Türkçe adlar, “(örnek)” etiketiyle), her biri bir ilana bağlı (en az 4’ü “Ebelik Stajı (Doğumhane)” ilanına — bu ilan yayımlanınca id’si değişebileceği için başvuranları ilan **başlığına** göre eşle), okul/bölüm, aşama, gönderilen CV sürümü adı ve kısa CV içeriği, gerekçe cümlesi. Görüntülenme ve yanıt süresi gibi istatistikleri de burada tanımla. Tipleri bu dosyada tanımla.
