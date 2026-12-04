import Link from "next/link";
import { PublicShell } from "@/components/shell";
import { Badge, ButtonLink, Mono } from "@/components/ui";

const cvLines = [
  { text: "Hasta kabul ve kayıt işlemlerine destek oldum", hit: true },
  { text: "Gebe izleminde vital bulguları ölçüp kaydettim", hit: true },
  { text: "Bebek izlemi ve aşı kayıtlarında görev aldım", hit: false },
  { text: "Temel Yaşam Desteği Eğitimi, 2025", hit: true },
];

function HeroDesk() {
  let n = 0;
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-label="Örnek: CV satırları ilan şartlarıyla eşleşiyor">
      {/* CV sayfası */}
      <div className="rounded-xl border border-cizgi bg-yuzey p-6 pb-10 shadow-[0_1px_0_#d9e0e6,0_18px_40px_-24px_rgba(19,35,46,.35)]">
        <div className="flex items-baseline justify-between">
          <p className="font-display text-lg font-bold">Elif Kaya</p>
          <Mono>Ana CV · sürüm 1</Mono>
        </div>
        <p className="text-sm text-soluk">Ebelik 4. sınıf · Ankara</p>
        <hr className="my-4 border-cizgi" />
        <Mono>Deneyim ve sertifikalar</Mono>
        <ul className="mt-2 space-y-2.5 text-[15px] leading-snug">
          {cvLines.map((l) => (
            <li key={l.text} className="flex gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-soluk/50" />
              <span>
                <span
                  className={l.hit ? "fosfor-anim" : ""}
                  style={l.hit ? { animationDelay: `${600 + n++ * 450}ms` } : undefined}
                >
                  {l.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {/* İlan kartı, CV’nin üstüne yarı binmiş */}
      <div className="relative -mt-6 ml-6 rounded-xl border-2 border-murekkep bg-yuzey p-5 sm:ml-16">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="petrol">Staj</Badge>
          <Badge>Ankara</Badge>
          <Mono className="ml-auto">Yeni ilan</Mono>
        </div>
        <p className="mt-2 font-display text-lg font-bold leading-tight">Ebelik Stajı (Doğumhane)</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className="flex gap-2">
            <span className="font-bold text-uyum">✓</span> Hasta kabul ve kayıt işlerine destek
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-uyum">✓</span> Temel yaşam desteği eğitimi
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-eksik">?</span> Hafta içi en az 3 gün: CV’nde bilgi yok, sana soracağız
          </li>
        </ul>
      </div>
    </div>
  );
}

const steps = [
  {
    h: "CV’ni hazırla",
    p: "PDF’ini yükle ya da bölüm bölüm oluştur. Analiz neyin eksik olduğunu gösterir; emin olamadığı yerde sana sorar, değişikliği sen onaylarsın.",
  },
  {
    h: "Sana uyan ilanları gör",
    p: "Mesleğine, şehrine ve çalışma türüne göre listelenir. Her ilanın yanında neden uyduğu ve hangi şartta bilgin eksik olduğu yazar.",
  },
  {
    h: "Başvurunu takip et",
    p: "Her ilana ayrı CV sürümü hazırla. Hangi sürümle başvurduğun kayıtlı kalır; sonradan CV’ni değiştirsen de geçmiş başvuru bozulmaz.",
  },
];

export default function Home() {
  return (
    <PublicShell
      right={
        <>
          <span className="hidden sm:block">
            <ButtonLink href="/giris" variant="sade">
              Giriş yap
            </ButtonLink>
          </span>
          <ButtonLink href="/isveren" variant="ikincil">
            <span className="sm:hidden">İlan yayımla</span>
            <span className="hidden sm:inline">İşverenler için ilan yayımla</span>
          </ButtonLink>
        </>
      }
    >
      <section className="grid items-center gap-12 pt-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div>
          <Mono>Staj ve ilk iş arayanlar için · her meslek</Mono>
          <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.02] tracking-tight sm:text-6xl">
            Tek CV,
            <br />
            her ilana <span className="fosfor">göre</span>.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-soluk">
            CV’ni güçlendir, sana uyan ilanları gör, her başvuru için ilana özel sürüm hazırla. Ebelikten yazılıma, hangi
            meslekte olursan ol.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/kayit" className="px-6 py-3 text-base">
              Başla
            </ButtonLink>
            <ButtonLink href="/giris" variant="ikincil" className="px-6 py-3 text-base sm:hidden">
              Giriş yap
            </ButtonLink>
            <span className="text-sm text-soluk">Ücretsiz plan ile başlayabilirsin.</span>
          </div>
        </div>
        <HeroDesk />
      </section>

      <section className="mt-24 grid gap-px overflow-hidden rounded-xl border border-cizgi bg-cizgi md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.h} className="bg-yuzey p-6">
            <h2 className="font-display text-xl font-bold">{s.h}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-soluk">{s.p}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="font-display text-3xl font-bold tracking-tight">CV’ne yazmadığın hiçbir şeyi eklemeyiz.</h2>
        <p className="mt-3 text-lg leading-relaxed text-soluk">
          Yapay zekâ görev, tarih, kurum, sayı ya da sertifika uydurmaz. Bir bilgi eksikse önce sorar; cevabını vermezsen o
          kısım eksik kalır. Her değişikliğin önceki ve yeni hâlini yan yana görür, kabul eder ya da atlarsın.
        </p>
      </section>

      <section className="mt-16 flex flex-col items-start gap-4 rounded-xl bg-murekkep p-8 text-white sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-2xl font-bold">İşverenler için ilan yayımlamak ücretsiz.</p>
          <p className="mt-1 text-white/75">İlanını aç, başvuruları kendi panelinden yönet.</p>
        </div>
        <Link
          href="/isveren"
          className="inline-flex items-center rounded-lg bg-fosfor px-5 py-2.5 text-sm font-semibold text-murekkep hover:bg-white sm:ml-auto"
        >
          İlan yayımla
        </Link>
      </section>
    </PublicShell>
  );
}
