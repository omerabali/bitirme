# Prompt — Kişi 2 (Kerem): aday paneli

> Bu metni depoya erişebilen bir yapay zekâ kod aracına ver: Cursor, Claude Code, Windsurf, VS Code + GitHub Copilot (Agent modu) gibi. Aracın proje klasörü açık olmalı. Kısa yol: araca *“docs/promptlar/kisi-2-aday-paneli.md dosyasını oku ve uygula”* yazmak yeterli.

Sen bu projede deneyimli bir frontend geliştiricisi ve arayüz tasarımcısısın. İş **dört aşamada** yapılacak. Aşamaları atlama.

## Aşama 1 — Projeyi anla (kod yazma)
Şu dosyaları sırayla oku: `README.md`, `docs/PLAN.md`, `docs/TASARIM.md`, `CONTRIBUTING.md`, `package.json`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui.tsx`, `src/components/kit.tsx`, `src/components/motion.tsx`, `src/components/shell.tsx`, `src/lib/types.ts`, `src/lib/store.ts`, `src/lib/actions.ts`, `src/lib/labels.ts`, `src/data/seed.ts`, `src/app/demo/bilesenler/page.tsx`, `src/lib/match.ts` ve mevcut `src/app/aday/` sayfaları.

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
- Yalnızca şu yerlere yaz: `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts`. Başka hiçbir dosyayı değiştirme, yeni paket kurma.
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

Önce `src/app/aday/layout.tsx` ile aday paneli düzenini kur: masaüstünde solda yan menü (Panom, İlanlar, CV Stüdyosu, Başvurularım, Ayarlar; ikonlu, aktif sayfa belirgin), üstte kullanıcı adı ve kalan hak rozeti; mobilde alt sekme çubuğu veya açılır menü. Sayfalar artık `AppShell` yerine bu düzeni kullansın. Profil veya plan yoksa mevcut `useCandidateGuard` yönlendirmesini koru.

1. **Pano (`/aday`)**: karşılama; 4 istatistik kartı (profil tamamlama yüzdesi, kaydedilen ilan, başvuru sayısı, kalan eşleştirme hakkı — sayaç animasyonlu); “Sana uyan ilanlar” (mevcut eşleştirme mantığı: `runMatching`, `lastMatch`, `newJobsSinceMatch`, “1 yeni ilan” uyarısı korunacak); CV puanı halkası ve en önemli 2 bulgu; son etkinlikler zaman çizelgesi (`src/mocks/aday.ts`).
2. **İlanlar (`/aday/ilanlar`)**: arama kutusu, filtreler (şehir, çalışma türü, çalışma biçimi, sektör), kart listesi; her kartta şirket baş harfli avatar, etiketler, “eşleşme” rozeti (son eşleştirmede varsa), Kaydet düğmesi. Filtre değişince liste animasyonla güncellensin. Listeye bakmak hak harcamaz.
3. **İlan detayı (`/aday/ilan/[id]`)**: mevcut içerik (gerekçe, zorunlu şartlarda ✓/?, “Başvuru hazırla” örnek akışı) korunacak; düzeni zenginleştir: üstte şirket başlığı, sağda yapışkan eylem kartı (Kaydet, Başvuru hazırla), benzer ilanlar.
4. **CV Stüdyosu (`/aday/cv`)**: üç bölmeli ekran — solda CV bölümleri listesi, ortada A4 kâğıdı görünümünde CV önizlemesi (`state.cv`), sağda analiz paneli (`state.analysis`: animasyonlu genel puan halkası, bölüm puanı çubukları, öncelik renkli bulgular). Bir bulguya tıklayınca ilgili CV satırı fosforla vurgulansın. “CV yükle” düğmesi: dosya seçimi → 2–3 sn “analiz ediliyor” animasyonu → örnek CV açılır (gerçek yükleme yok). Ask AI / Fix AI: bulgu kartında soru, cevap kutusu, önceki/önerilen karşılaştırması, Kabul et / Atla (örnek veriyle, ekranda “örnek akış” yazsın).
5. **Başvurularım (`/aday/basvurular`)**: `state.tracking` kayıtları; tablo ve kanban (Kaydedildi, Hazırlanıyor, Başvuruldu, Mülakat, Sonuçlandı) görünümü arasında geçiş. Durum değişikliği mevcut `setTrackStatus` ile; gönderilen CV sürümü görünsün. Boşsa ilanlara yönlendiren boş durum.
6. **Ayarlar (`/aday/ayarlar`)**: sekmeler — Profil, İş arama tercihleri (`/baslangic`’e bağlantı), Plan ve kullanım (kalan hak, dönem, yenilenme tarihi), Bildirimler (yalnızca görünüm).

`src/mocks/aday.ts` içinde ekranlar için gereken ek örnek veriyi tanımla (son etkinlikler, profil tamamlama adımları, ikinci bir CV sürümü “Ankara Ebelik CV sürüm 1” vb.). Tipleri bu dosyada tanımla.
