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
