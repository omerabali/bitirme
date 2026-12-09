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
import { EASE } from "@/components/motion";
import { Logo, Notice } from "@/components/ui";
import { emptyCv } from "@/lib/cv";
import { runMatch, tokens } from "@/lib/match";
import { saveOnboarding } from "@/lib/server/profil";
import type { CandidateProfile, Goal, Job, SearchStatus, WorkType } from "@/lib/types";

// Listede yoksa aday kendi yazar; bu liste yalnızca hız içindir. Hiçbir meslek öne çıkarılmaz.
const MESLEKLER: [string, string[]][] = [
  ["Mühendislik", ["İnşaat mühendisi", "Makine mühendisi", "Elektrik-elektronik mühendisi", "Endüstri mühendisi", "Gıda mühendisi", "Ziraat mühendisi"]],
  ["İş, finans ve yönetim", ["Muhasebe", "İnsan kaynakları", "Satış temsilcisi", "Mağaza yöneticisi", "Dış ticaret", "Lojistik"]],
  ["Hukuk ve kamu", ["Avukat", "Hukuk stajyeri", "Sosyal hizmet uzmanı"]],
  ["Sağlık", ["Hemşire", "Ebe", "Fizyoterapist", "Eczacı", "Diyetisyen", "Veteriner hekim"]],
  ["Eğitim ve psikoloji", ["Okul öncesi öğretmeni", "Sınıf öğretmeni", "İngilizce öğretmeni", "Psikolog"]],
  ["Yazılım ve veri", ["Frontend geliştirici", "Backend geliştirici", "Veri analisti", "Mobil geliştirici"]],
  ["Tasarım, medya ve iletişim", ["Grafik tasarımcı", "Mimar", "İç mimar", "Muhabir", "Dijital pazarlama", "İçerik editörü"]],
  ["Turizm, gıda ve hizmet", ["Ön büro", "Aşçı", "Otomotiv teknisyeni", "Kasiyer"]],
];
const SEHIRLER = ["Ankara", "İstanbul", "İzmir", "Bursa", "Antalya", "Kocaeli", "Konya", "Eskişehir", "Gaziantep", "Trabzon", "Kırklareli"];

type Answers = { durum: SearchStatus | ""; role: string; types: WorkType[]; city: string; remote: boolean; hedef: Goal[] };
const DRAFT_KEY = "proofcv-kisa-sorular";

function Option({ icon: Icon, title, sub, on, onClick, multi }: { icon: typeof Check; title: string; sub?: string; on: boolean; onClick: () => void; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={on}
      onClick={onClick}
      className={`flex w-full items-center gap-3.5 rounded-xl border bg-yuzey px-4 py-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-18px_rgba(19,35,46,.45)] ${
        on ? "border-petrol ring-2 ring-petrol/20" : "border-cizgi hover:border-petrol/40"
      }`}
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors ${on ? "bg-petrol text-white" : "bg-kagit text-petrol"}`}>
        <Icon size={19} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {sub && <span className="block text-sm text-soluk">{sub}</span>}
      </span>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${on ? "border-petrol bg-petrol text-white" : "border-cizgi"}`}>
        {on && <Check size={12} strokeWidth={3} aria-hidden />}
      </span>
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
        className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-fosfor"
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
            className="flex items-center gap-3 rounded-xl border border-cizgi bg-yuzey p-3"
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
              placeholder="Mesleğini veya pozisyonu yaz: Avukat, Aşçı, İnşaat mühendisi…"
              className="w-full rounded-2xl border border-cizgi bg-yuzey py-4 pl-11 pr-4 text-base shadow-sm focus:border-petrol focus:outline-none focus:ring-2 focus:ring-petrol/20"
              aria-label="Meslek veya pozisyon"
            />
          </label>
          <div className="mt-5 max-h-[38vh] space-y-4 overflow-y-auto pr-1">
            {filtered.map(([g, list]) => (
              <div key={g}>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-soluk">{g}</p>
                <div className="flex flex-wrap gap-2">
                  {list.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        set({ role: m });
                        setQ("");
                      }}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${a.role === m ? "border-petrol bg-petrol text-white" : "border-cizgi bg-yuzey hover:border-petrol"}`}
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
              className="w-full rounded-2xl border border-cizgi bg-yuzey py-4 pl-11 pr-4 text-base shadow-sm focus:border-petrol focus:outline-none focus:ring-2 focus:ring-petrol/20"
              aria-label="Şehir"
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            {SEHIRLER.map((c) => (
              <button key={c} type="button" onClick={() => set({ city: c })} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${a.city === c ? "border-petrol bg-petrol text-white" : "border-cizgi bg-yuzey hover:border-petrol"}`}>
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
  const pct = ((step + 1) / steps.length) * 100;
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
          <Link href="/" className="absolute right-0 rounded-lg p-2 text-soluk hover:bg-yuzey hover:text-murekkep" aria-label="Çık">
            <X size={18} />
          </Link>
        </div>
        <div className="mt-7 flex items-center gap-3">
          <button
            onClick={() => go(-1)}
            disabled={step === 0}
            className="rounded-lg p-1 text-soluk transition hover:bg-yuzey hover:text-murekkep disabled:invisible"
            aria-label="Geri"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cizgi" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length}>
            <motion.div className="h-full rounded-full bg-murekkep" animate={{ width: `${pct}%` }} transition={{ duration: 0.4, ease: EASE }} />
          </div>
          <span className="w-7" aria-hidden />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 overflow-hidden px-5 pb-32 pt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section key={step} {...slide}>
            <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight sm:text-[30px]">{cur.title}</h1>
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
            className="mx-auto block w-full max-w-sm rounded-full bg-petrol py-4 text-base font-semibold text-white shadow-[0_10px_30px_-12px_rgba(31,78,95,.8)] transition hover:bg-petrol-koyu disabled:cursor-not-allowed disabled:bg-petrol/35 disabled:shadow-none"
          >
            {saving ? "Kaydediliyor…" : (cur.cta ?? "Devam et")}
          </button>
        </div>
      )}
    </div>
  );
}
