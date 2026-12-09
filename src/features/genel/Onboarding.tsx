"use client";
// Kısa sorular: JobStep tarzı, her ekranda tek soru. Cevaplar profile yazılır, eşleştirmede kullanılır.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft, Briefcase, Check, Clock, Compass, FileText, GraduationCap, Hourglass, Laptop, MapPin, MessagesSquare, Search, Send, Sparkles, X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { Avatar } from "@/components/kit";
import { EASE, Isaret } from "@/components/motion";
import { Logo, Notice } from "@/components/ui";
import { emptyCv } from "@/lib/cv";
import { runMatch, tokens } from "@/lib/match";
import { saveOnboarding } from "@/lib/server/profil";
import type { CandidateProfile, Goal, Job, SearchStatus, WorkType } from "@/lib/types";

const MESLEKLER: [string, string[]][] = [
  ["Yazılım ve veri", ["Frontend geliştirici", "Backend geliştirici", "Veri analisti", "Mobil geliştirici"]],
  ["İş, finans ve yönetim", ["Muhasebe", "İnsan kaynakları", "Lojistik", "Satış temsilcisi", "Pazarlama"]],
  ["Mühendislik", ["Makine mühendisi", "İnşaat mühendisi", "Elektrik-elektronik mühendisi", "Endüstri mühendisi"]],
  ["Eğitim", ["Okul öncesi öğretmeni", "Sınıf öğretmeni", "İngilizce öğretmeni"]],
  ["Tasarım ve iletişim", ["Grafik tasarımcı", "UI/UX tasarımcı", "İçerik editörü"]],
  ["Sağlık", ["Hemşire", "Ebe", "Fizyoterapist", "Diyetisyen"]],
];
const SEHIRLER = ["Ankara", "İstanbul", "İzmir", "Bursa", "Kırklareli", "Antalya"];

type Answers = { durum: SearchStatus | ""; role: string; types: WorkType[]; city: string; remote: boolean; hedef: Goal[] };
const DRAFT_KEY = "proofcv-kisa-sorular";

/** Seçenek: cevap kâğıdındaki gibi önde bir daire; seçilince kurşunla dolar */
function Option({ icon: Icon, title, sub, on, onClick, multi }: { icon: typeof Check; title: string; sub?: string; on: boolean; onClick: () => void; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={on}
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-[10px] border bg-yuzey px-4 py-3.5 text-left transition-[border-color,box-shadow] duration-150 ${
        on ? "border-murekkep shadow-[0_8px_20px_-16px_rgba(30,29,36,.6)]" : "border-cizgi hover:border-kursun-cizgi"
      }`}
    >
      <Isaret dolu={on} size={22} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {sub && <span className="block text-sm text-soluk">{sub}</span>}
      </span>
      <Icon size={18} aria-hidden className={on ? "shrink-0 text-murekkep" : "shrink-0 text-soluk"} />
    </button>
  );
}

function Hazirlaniyor({ a, jobs: published }: { a: Answers; jobs: Job[] }) {
  const reduce = useReducedMotion();
  const p = { targetRole: a.role, city: a.city, workTypes: a.types, remoteOk: a.remote };
  // Hak harcamaz: yalnızca önizleme için sıralar, sonucu kaydetmez
  const all = runMatch(published, p, emptyCv()).map((r) => published.find((j) => j.id === r.jobId)!);
  // Önizlemede önce seçilen meslekle örtüşen ilanlar gelir ("Ebe" ~ "Ebelik", "Öğretmen" ~ "Öğretmenliği")
  const roleTok = tokens(a.role);
  const roleHit = (t: string) => {
    const jt = tokens(t);
    return roleTok.filter((r) => jt.some((x) => x.startsWith(r) || r.startsWith(x))).length;
  };
  const matched = all.filter((j) => roleHit(`${j.title} ${j.sector}`) > 0);
  const jobs = matched;
  const tip = a.types.map((t) => ({ staj: "staj", "tam-zamanli": "tam zamanlı", "yari-zamanli": "yarı zamanlı" })[t]).join(" / ");
  return (
    <div className="text-center">
      <motion.div
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="mx-auto grid h-16 w-16 place-items-center rounded-[12px] bg-isaret"
      >
        <Sparkles size={28} aria-hidden />
      </motion.div>
      {matched.length > 0 ? (
        <>
          <p className="mt-6 font-display text-5xl font-bold">{matched.length}</p>
          <p className="mt-1 text-lg text-soluk">
            açık ilan “{a.role}” için {a.city} ve {tip} tercihine uyuyor
          </p>
        </>
      ) : (
        <>
          <p className="mt-6 font-display text-2xl font-bold">Mesleğine uyan ilanlar yolda</p>
          <p className="mt-2 text-soluk">
            “{a.role}” için şu an açık ilan yok. Yeni ilanlar geldikçe panonda göreceksin; tercihlerini sonra genişletebilirsin.
          </p>
        </>
      )}
      <div className="mx-auto mt-8 max-w-md space-y-2.5 text-left">
        {jobs.slice(0, 3).map((j, i) => (
          <motion.div
            key={j.id}
            initial={reduce ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: EASE, delay: 0.3 + i * 0.15 }}
            className="flex items-center gap-3 rounded-[10px] border border-cizgi bg-yuzey p-3"
          >
            <Avatar name={j.companyName} size={36} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{j.title}</p>
              <p className="truncate text-xs text-soluk">{j.companyName}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-sm text-soluk">Sıralama ve neden uyduğu, panonda CV’ne göre çıkacak.</p>
    </div>
  );
}

export function Onboarding({ initial, hasPlan, jobs }: { initial: CandidateProfile; hasPlan: boolean; jobs: Job[] }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [q, setQ] = useState("");
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [a, setA] = useState<Answers>({
    durum: initial.searchStatus ?? "",
    role: initial.targetRole,
    types: initial.workTypes,
    city: initial.city,
    remote: initial.remoteOk,
    hedef: initial.goals,
  });
  const set = (p: Partial<Answers>) => setA((x) => ({ ...x, ...p }));

  // Ara adımlar tarayıcıda tutulur: sayfa yenilenirse kaldığı adımdan devam eder
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as { a: Answers; step: number };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı taslağı yalnızca istemcide okunabilir
      setA(d.a);
      setStep(Math.min(d.step, 5));
    } catch {
      /* bozuk taslak yok sayılır */
    }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ a, step }));
    } catch {
      /* gizli pencere */
    }
  }, [a, step]);

  const finish = () => {
    setError(null);
    startSaving(async () => {
      const r = await saveOnboarding({
        searchStatus: a.durum as SearchStatus,
        targetRole: a.role.trim(),
        city: a.city.trim(),
        workTypes: a.types,
        remoteOk: a.remote,
        goals: a.hedef,
      });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      sessionStorage.removeItem(DRAFT_KEY);
      router.push(hasPlan ? "/aday?tercih=degisti" : "/plan");
    });
  };

  const filtered = useMemo(() => {
    const t = q.trim().toLocaleLowerCase("tr-TR");
    return MESLEKLER.map(([g, l]) => [g, l.filter((m) => !t || m.toLocaleLowerCase("tr-TR").includes(t))] as const).filter(([, l]) => l.length);
  }, [q]);

  const steps: { title: string; sub?: string; valid: boolean; auto?: boolean; body: ReactNode; cta?: string }[] = [
    {
      title: "Şu an iş ya da staj arıyor musun?",
      valid: !!a.durum,
      auto: true,
      body: (
        <div className="space-y-3" role="radiogroup">
          {(
            [
              ["aktif", Send, "Evet, aktif başvuruyorum", "Bu hafta başvuru yapacağım."],
              ["bakiniyor", Compass, "Bakınıyorum", "Ne var ne yok görmek istiyorum."],
              ["henuz-degil", Hourglass, "Henüz değil", "Mezuniyete ya da staj dönemine hazırlanıyorum."],
            ] as const
          ).map(([k, I, t, s]) => (
            <Option key={k} icon={I} title={t} sub={s} on={a.durum === k} onClick={() => { set({ durum: k }); go(1); }} />
          ))}
        </div>
      ),
    },
    {
      title: "Hangi meslekte veya pozisyonda çalışmak istiyorsun?",
      sub: "Listede yoksa kendin yaz.",
      valid: a.role.trim().length >= 2 && a.role.trim().length <= 80,
      body: (
        <div>
          <label className="relative block">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soluk" aria-hidden />
            <input
              autoFocus
              value={q || a.role}
              onChange={(e) => {
                setQ(e.target.value);
                set({ role: e.target.value });
              }}
              placeholder="Örneğin: Muhasebe, Frontend geliştirici, Öğretmen"
              className="w-full rounded-[12px] border border-cizgi bg-yuzey py-4 pl-11 pr-4 text-base shadow-sm focus:border-murekkep focus:outline-none focus:ring-2 focus:ring-kursun/20"
              aria-label="Meslek veya pozisyon"
            />
          </label>
          <div className="mt-5 max-h-[38vh] space-y-4 overflow-y-auto pr-1">
            {filtered.map(([g, list]) => (
              <div key={g}>
                <p className="mb-2 text-xs font-semibold text-form-murekkep">{g}</p>
                <div className="flex flex-wrap gap-2">
                  {list.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        set({ role: m });
                        setQ("");
                      }}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${a.role === m ? "border-kursun bg-kursun text-white" : "border-cizgi bg-yuzey hover:border-kursun"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Ne tür bir iş arıyorsun?",
      sub: "Birden fazla seçebilirsin.",
      valid: a.types.length > 0,
      body: (
        <div className="space-y-3">
          {(
            [
              ["staj", GraduationCap, "Staj", "Zorunlu veya gönüllü staj"],
              ["tam-zamanli", Briefcase, "Tam zamanlı", "İlk iş veya yeni mezun pozisyonları"],
              ["yari-zamanli", Clock, "Yarı zamanlı", "Okulla birlikte yürütülebilen işler"],
            ] as const
          ).map(([k, I, t, s]) => (
            <Option key={k} multi icon={I} title={t} sub={s} on={a.types.includes(k)} onClick={() => set({ types: a.types.includes(k) ? a.types.filter((x) => x !== k) : [...a.types, k] })} />
          ))}
        </div>
      ),
    },
    {
      title: "Hangi şehirde çalışmak istiyorsun?",
      valid: a.city.trim().length >= 2 && a.city.trim().length <= 60,
      body: (
        <div>
          <label className="relative block">
            <MapPin size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soluk" aria-hidden />
            <input
              value={a.city}
              onChange={(e) => set({ city: e.target.value })}
              placeholder="Şehir yaz"
              className="w-full rounded-[12px] border border-cizgi bg-yuzey py-4 pl-11 pr-4 text-base shadow-sm focus:border-murekkep focus:outline-none focus:ring-2 focus:ring-kursun/20"
              aria-label="Şehir"
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            {SEHIRLER.map((c) => (
              <button key={c} type="button" onClick={() => set({ city: c })} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${a.city === c ? "border-kursun bg-kursun text-white" : "border-cizgi bg-yuzey hover:border-kursun"}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="mt-6">
            <Option multi icon={Laptop} title="Uzaktan çalışabileceğim ilanları da göster" sub="Şehir dışındaki uzaktan ilanlar da listelenir." on={a.remote} onClick={() => set({ remote: !a.remote })} />
          </div>
        </div>
      ),
    },
    {
      title: "İlanlara senin için baktık",
      valid: true,
      body: <Hazirlaniyor a={a} jobs={jobs} />,
    },
    {
      title: "ProofCV sana en çok nerede yardım etsin?",
      sub: "Panonu buna göre düzenleyeceğiz.",
      valid: a.hedef.length > 0,
      cta: "Bitir",
      body: (
        <div className="space-y-3">
          {(
            [
              ["ilan-bulmak", Search, "Bana uyan ilanları bulmak"],
              ["cv-guclendirmek", FileText, "CV’mi güçlendirmek"],
              ["basvuru-duzeni", Send, "Başvurularımı düzenli tutmak"],
              ["mulakat-hazirlik", MessagesSquare, "Mülakata hazırlanmak"],
            ] as const
          ).map(([k, I, t]) => (
            <Option key={k} multi icon={I} title={t} on={a.hedef.includes(k)} onClick={() => set({ hedef: a.hedef.includes(k) ? a.hedef.filter((x) => x !== k) : [...a.hedef, k] })} />
          ))}
        </div>
      ),
    },
  ];

  function go(d: number) {
    const next = step + d;
    if (next >= steps.length) return finish();
    if (next < 0) return;
    setDir(d);
    setTimeout(() => setStep(next), d > 0 && steps[step].auto ? 220 : 0);
  }

  const cur = steps[step];
  const slide = reduce
    ? {}
    : {
        initial: { opacity: 0, x: dir * 60 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dir * -60 },
        transition: { duration: 0.32, ease: EASE },
      };

  return (
    <div className="relative flex min-h-screen flex-col">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(800px_500px_at_100%_0%,rgba(255,225,90,.28),transparent_60%),radial-gradient(700px_500px_at_0%_100%,rgba(31,78,95,.08),transparent_60%)]" />
      <header className="mx-auto w-full max-w-md px-5 pt-6">
        <div className="relative flex items-center justify-center">
          <Link href="/" aria-label="ProofCV ana sayfa">
            <Logo />
          </Link>
          <Link href="/" className="absolute right-0 rounded-md p-2 text-soluk hover:bg-yuzey hover:text-murekkep" aria-label="Çık">
            <X size={18} />
          </Link>
        </div>
        <div className="mt-7 flex items-center gap-3">
          <button
            onClick={() => go(-1)}
            disabled={step === 0}
            className="rounded-md p-1 text-soluk transition hover:bg-yuzey hover:text-murekkep disabled:invisible"
            aria-label="Geri"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex flex-1 items-center justify-center gap-2" role="progressbar" aria-label="Kısa sorular" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length} aria-valuetext={`${step + 1}. soru / ${steps.length}`}>
            {steps.map((_, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className={`h-px w-4 sm:w-6 ${i <= step ? "bg-murekkep" : "bg-form-cizgi"}`} />}
                <Isaret dolu={i <= step} size={i === step ? 16 : 12} />
              </span>
            ))}
          </div>
          <span className="w-7" aria-hidden />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 overflow-hidden px-5 pb-32 pt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section key={step} {...slide}>
            <h1 className="font-display text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[36px]">{cur.title}</h1>
            {cur.sub && <p className="mt-2 text-soluk">{cur.sub}</p>}
            <div className="mt-7">{cur.body}</div>
            {error && step === steps.length - 1 && <Notice tone="hata" className="mt-5">{error}</Notice>}
          </motion.section>
        </AnimatePresence>
      </main>

      {!cur.auto && (
        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-kagit via-kagit/95 to-transparent px-5 pb-6 pt-10">
          <button
            onClick={() => go(1)}
            disabled={!cur.valid || saving}
            aria-busy={saving}
            className="mx-auto block w-full max-w-sm rounded-md bg-kursun py-3.5 text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-kursun-koyu active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-kursun/35 disabled:active:scale-100"
          >
            {saving ? "Kaydediliyor…" : (cur.cta ?? "Devam et")}
          </button>
        </div>
      )}
    </div>
  );
}
