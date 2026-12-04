# Prompt — Kişi 1 (Ömer): açılış, giriş/kayıt, kısa sorular, plan

> Bu metni depoya erişebilen bir yapay zekâ kod aracına ver: Cursor, Claude Code, Windsurf, VS Code + GitHub Copilot (Agent modu) gibi. Aracın proje klasörü açık olmalı. Kısa yol: araca *“docs/promptlar/kisi-1-omer-genel.md dosyasını oku ve uygula”* yazmak yeterli.

Sen bu projede deneyimli bir frontend geliştiricisi ve arayüz tasarımcısısın. İş **dört aşamada** yapılacak. Aşamaları atlama.

## Aşama 1 — Projeyi anla (kod yazma)
Şu dosyaları sırayla oku: `README.md`, `docs/PLAN.md`, `docs/TASARIM.md`, `CONTRIBUTING.md`, `package.json`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui.tsx`, `src/components/kit.tsx`, `src/components/motion.tsx`, `src/components/shell.tsx`, `src/lib/types.ts`, `src/lib/store.ts`, `src/lib/actions.ts`, `src/lib/labels.ts`, `src/data/seed.ts`, `src/app/demo/bilesenler/page.tsx`, mevcut `src/app/page.tsx`, `kayit`, `giris`, `baslangic`, `plan` sayfaları.

Sonra bana kısa bir özet yaz (en fazla 15 madde):
- Proje ne yapıyor, kimler kullanıyor.
- Klasör yapısı ve hangi klasörün kime ait olduğu.
- Veri nasıl okunuyor ve değiştiriliyor (`useDemo`, `update`, `actions`), sekmeler arası paylaşım nasıl çalışıyor.
- Tasarım dili: renkler, fontlar, hazır bileşenler, animasyon parçaları.
- Benim ekranlarımın şu an ne durumda olduğu.
- Anlamadığın veya çelişkili gördüğün bir şey varsa onu da yaz.

## Aşama 2 — Plan yap ve onay al (kod yazma)
Aşağıdaki “Senin ekranların” listesine göre bir plan çıkar: oluşturacağın/değiştireceğin dosyaların tam yolları, her ekranda hangi hazır bileşenleri kullanacağın, `src/mocks/` içine hangi örnek veriyi ekleyeceğin, hangi animasyonların nerede olacağı. **Planı bana göster ve onay vermemi bekle.** Ben “devam” demeden kod yazma.

## Aşama 3 — Uygula
- Yalnızca şu yerlere yaz: `src/app/page.tsx`, `src/app/giris/`, `src/app/kayit/`, `src/app/baslangic/`, `src/app/plan/`, `src/app/demo/`, `src/features/genel/`, `src/mocks/genel.ts`. Başka hiçbir dosyayı değiştirme, yeni paket kurma.
- `docs/TASARIM.md` kurallarına birebir uy; önce `@/components/kit`, `@/components/motion` ve `@/components/ui` içindeki hazır parçaları kullan.
- Ekranları birer birer bitir; her ekrandan sonra `npm run dev` ile açılıp açılmadığını kontrol et.

## Aşama 4 — Gözden geçir
- `npm run lint` ve `npm run build` hatasız geçmeli; hata varsa düzelt.
- Her ekranı 390 px (mobil) ve 1360 px (masaüstü) genişlikte kontrol et: taşma, kırık hizalama, okunmayan metin olmasın.
- Kontrol listesi: her tıklanabilir öğede hover ve klavye odağı var; sayfalarda giriş animasyonu, listelerde sıralı beliriş, sayılarda sayaç var; boş durumlar `EmptyState` ile; tüm kişi/kurum adları “(örnek)”.
- `git status` ile değişen dosyaları listele; izin verilen klasörler dışında bir dosya değiştiyse geri al.
- Sonunda bana: değişen dosyalar, her ekranın kısa açıklaması ve denemem gereken akış.

---

## Proje bağlamı (değiştirme, olduğu gibi kullan)

ProofCV, staj ve ilk iş arayanlar için Türkçe, iki taraflı bir CV ve ilan platformu. Aday CV’sini hazırlar, analiz alır, ona uyan ilanları gerekçesiyle görür, ilana özel CV sürümü hazırlar, başvurularını takip eder. İşveren ücretsiz ilan yayımlar ve başvuruları kendi panelinden yönetir. Her meslek için çalışır; demo örneği **Ankara’da ebelik stajı arayan Elif Kaya** (örnek kişi).

Bu çalışma **7 Aralık ön prototipi**: veritabanı ve yapay zekâ yok, her şey örnek veriyle çalışır ama gerçek bir ürün gibi görünmeli.

**Teknik yapı (depoda hazır):**
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Bu Next.js sürümü eğitim verindekinden yeni olabilir; şüphede `node_modules/next/dist/docs/` altındaki belgelere bak.
- Animasyon: `import { motion, AnimatePresence } from "motion/react"`. İkon: `lucide-react`.
- Tasarım token’ları `src/app/globals.css` içinde. Renk sınıfları: `murekkep` (metin), `soluk` (ikincil metin), `kagit` (arka plan), `yuzey` (kart), `cizgi` (kenarlık), `petrol` / `petrol-koyu` (ana renk), `fosfor` (sarı vurgu: yalnızca “CV ile ilan buluştu” anlamında), `uyum` (yeşil, karşılanan şart), `eksik` (turuncu, eksik bilgi). Fontlar: `font-display` (başlıklar), `font-sans` (metin), `font-mono` (küçük etiket). `.fosfor` sınıfı metnin altını sarı kalemle işaretler.
- Ortak bileşenler: `src/components/ui.tsx` (`Button`, `ButtonLink`, `Card`, `Badge`, `Field`, `inputCls`, `Chip`, `Logo`, `Mono`), `src/components/kit.tsx` (`PageHeader`, `StatCard`, `SectionCard`, `EmptyState`, `Avatar`, `Skeleton`, `SideLink`, `hoverKart`), `src/components/motion.tsx` (`FadeIn`, `Stagger`, `StaggerItem`, `CountUp`, `ScoreRing`, `ProgressBar`), sayfa çerçeveleri `src/components/shell.tsx` (`DemoBar`, `AppShell`, `PublicShell`). Hepsinin canlı örneği: `/demo/bilesenler`. Görsel kurallar: `docs/TASARIM.md`.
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

1. **Açılış sayfası (`/`)** — en çok emek burada:
   - Üst menü: logo, “Nasıl çalışır”, “İşverenler için”, “Fiyatlar” (sayfa içi kaydırma), “Giriş yap”, “Başla”. Kaydırınca hafif gölge alan yapışkan menü, mobilde açılır menü.
   - Hero: mevcut fikri koru (CV satırları ilan şartlarıyla eşleştikçe fosforla işaretleniyor), ama daha canlı yap: ilan kartı yandan kayarak gelsin, eşleşen şartlar tek tek ✓ alsın, küçük bir “eşleşme gerekçesi” baloncuğu belirsin.
   - “Nasıl çalışır”: 4 adım (CV’ni hazırla → analiz ve sorular → sana uyan ilanlar → ilana özel CV ve takip), kaydırdıkça beliren.
   - Özellikler: ikonlu 6 kart (Ask AI, Fix AI, gerekçeli öneriler, sürüm takibi, her meslek için, işverene ücretsiz ilan), hover’da hafif yükselme.
   - Aday / İşveren sekmeli bölüm: sekmeye göre farklı fayda listesi ve küçük ekran önizlemesi.
   - “Uydurmayız” bölümü: önceki/önerilen madde örneği ile yapay zekânın bilgi eklemediğini anlatan kısım.
   - Fiyatlar: Ücretsiz ve Pro (örnek) kartları, kısa karşılaştırma.
   - SSS: 5–6 soru, açılır-kapanır (`src/mocks/genel.ts`’ten).
   - Alt bilgi.
2. **Kayıt (`/kayit`) ve Giriş (`/giris`)**: iki sütunlu düzen — solda form, sağda ürün görseli ve kısa cümle. Aday/İşveren seçimi. Giriş sayfasında demo için “Aday olarak devam et” ve “İşveren olarak devam et”. Mevcut yönlendirme mantığını koru.
3. **Kısa sorular (`/baslangic`)**: tek sayfa yerine adım adım sihirbaz (1 Meslek/pozisyon, 2 Şehir, 3 Çalışma türü ve uzaktan tercihi, 4 Özet). Üstte ilerleme çubuğu, adımlar arası kayarak geçiş, geri/ileri. Meslek adımında arama yapılabilen öneri listesi (sağlık, eğitim, yazılım, finans, tasarım…). Sonunda mevcut `setProfile` ile kaydet.
4. **Plan (`/plan`)**: fiyat kartları, önerilen planı vurgula, “Ücretsiz devam et” her zaman belirgin. Mevcut `choosePlan` mantığını koru.
5. **Demo kontrol (`/demo`)**: mevcut işlevi koru, görünümü toparla.

Mevcut akışı bozma: `/kayit → /baslangic → /plan → /aday`.
