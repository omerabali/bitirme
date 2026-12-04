"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/kit";
import { ProgressBar } from "@/components/motion";
import { PublicShell } from "@/components/shell";
import { Button, Chip, Field, inputCls } from "@/components/ui";
import { setProfile } from "@/lib/actions";
import { update, useDemo } from "@/lib/store";
import type { CandidateProfile, WorkType } from "@/lib/types";
import { CITIES, ROLE_GROUPS } from "@/mocks/genel";
import { Search } from "lucide-react";

const TYPES: [WorkType, string][] = [
  ["staj", "Staj"],
  ["tam-zamanli", "Tam zamanlı"],
  ["yari-zamanli", "Yarı zamanlı"],
];

const STEPS = ["Meslek", "Şehir", "Çalışma türü", "Özet"];

export default function Baslangic() {
  const { state, ready } = useDemo();
  if (!ready) {
    return (
      <PublicShell>
        <div className="mx-auto mt-10 h-2 max-w-xl animate-pulse rounded-full bg-cizgi" />
      </PublicShell>
    );
  }
  return <Wizard initial={state.profile} hasPlan={!!state.usage} />;
}

function Wizard({ initial, hasPlan }: { initial?: CandidateProfile; hasPlan: boolean }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [role, setRole] = useState(initial?.targetRole ?? "");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(initial?.city ?? "");
  const [types, setTypes] = useState<WorkType[]>(initial?.workTypes ?? ["staj"]);
  const [remote, setRemote] = useState(initial?.remoteOk ?? false);

  const roles = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr");
    return ROLE_GROUPS.map((g) => ({
      ...g,
      roles: g.roles.filter((r) => !q || r.toLocaleLowerCase("tr").includes(q) || g.group.toLocaleLowerCase("tr").includes(q)),
    })).filter((g) => g.roles.length > 0);
  }, [query]);

  const go = (next: number) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const toggle = (t: WorkType) => setTypes((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));
  const canNext = step === 0 ? role.trim().length > 0 : step === 1 ? city.trim().length > 0 : step === 2 ? types.length > 0 : true;

  const save = () => {
    const reg = JSON.parse(sessionStorage.getItem("proofcv-kayit") ?? "{}") as { fullName?: string; email?: string };
    update((s) =>
      setProfile(s, {
        fullName: reg.fullName ?? s.profile?.fullName ?? s.cv.personal.fullName,
        email: reg.email ?? s.profile?.email ?? s.cv.personal.email,
        targetRole: role.trim(),
        city: city.trim(),
        workTypes: types,
        remoteOk: remote,
      }),
    );
    router.push(hasPlan ? "/aday" : "/plan");
  };

  return (
    <PublicShell>
      <div className="mx-auto mt-6 max-w-xl">
        <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">
          {step + 1} / {STEPS.length} · {STEPS[step]}
        </p>
        <div className="mt-3">
          <ProgressBar value={((step + 1) / STEPS.length) * 100} />
        </div>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={reduce ? false : { opacity: 0, x: dir * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: dir * -28 }}
            transition={{ duration: 0.22 }}
            className="mt-6"
          >
            {step === 0 && (
              <div>
                <h1 className="font-display text-3xl font-bold leading-tight">Hangi meslekte çalışmak istiyorsun?</h1>
                <Field label="Pozisyon">
                  <input className={`${inputCls} mt-3`} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Örneğin: Ebe" required />
                </Field>
                <label className="mt-4 block text-sm font-semibold">
                  Önerilerde ara
                  <span className="relative mt-1.5 block">
                    <Search size={16} className="pointer-events-none absolute left-3 top-3 text-soluk" aria-hidden />
                    <input className={`${inputCls} pl-9`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Sağlık, yazılım, eğitim…" />
                  </span>
                </label>
                <div className="mt-4 space-y-4">
                  {roles.length === 0 ? (
                    <EmptyState icon={Search} title="Bu aramaya öneri yok" text="Pozisyonu yukarıya kendin yaz. Liste yalnızca hız içindir." />
                  ) : (
                    roles.map((g) => (
                      <div key={g.group}>
                        <p className="mb-2 text-sm font-semibold">{g.group}</p>
                        <div className="flex flex-wrap gap-2">
                          {g.roles.map((r) => (
                            <Chip key={r} on={role === r} onClick={() => setRole(r)}>
                              {r}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            {step === 1 && (
              <div>
                <h1 className="font-display text-3xl font-bold leading-tight">Hangi şehirde çalışmak istiyorsun?</h1>
                <Field label="Şehir">
                  <input className={`${inputCls} mt-3`} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Örneğin: Ankara" required />
                </Field>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CITIES.map((c) => (
                    <Chip key={c} on={city === c} onClick={() => setCity(c)}>
                      {c}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <h1 className="font-display text-3xl font-bold leading-tight">Ne tür bir iş arıyorsun?</h1>
                <div className="mt-4 flex flex-wrap gap-2">
                  {TYPES.map(([t, l]) => (
                    <Chip key={t} on={types.includes(t)} onClick={() => toggle(t)}>
                      {l}
                    </Chip>
                  ))}
                </div>
                <label className="mt-5 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="h-4 w-4 accent-petrol" />
                  Uzaktan çalışabileceğim ilanları da göster
                </label>
                {types.length === 0 && <p className="mt-3 text-sm text-eksik">En az bir çalışma türü seç.</p>}
              </div>
            )}
            {step === 3 && (
              <div>
                <h1 className="font-display text-3xl font-bold leading-tight">Böyle kaydedelim.</h1>
                <dl className="mt-4 space-y-3 rounded-xl border border-cizgi bg-yuzey p-5 text-sm">
                  <div>
                    <dt className="text-soluk">Pozisyon</dt>
                    <dd className="font-semibold">{role}</dd>
                  </div>
                  <div>
                    <dt className="text-soluk">Şehir</dt>
                    <dd className="font-semibold">{city}</dd>
                  </div>
                  <div>
                    <dt className="text-soluk">Çalışma</dt>
                    <dd className="font-semibold">
                      {TYPES.filter(([t]) => types.includes(t))
                        .map(([, l]) => l)
                        .join(", ")}
                      {remote ? " · uzaktan da olur" : ""}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-sm text-soluk">Sonradan ayarlardan değiştirebilirsin.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex gap-2">
          {step > 0 && (
            <Button type="button" variant="ikincil" onClick={() => go(step - 1)}>
              Geri
            </Button>
          )}
          {step < 3 ? (
            <Button type="button" disabled={!canNext} onClick={() => go(step + 1)}>
              İleri
            </Button>
          ) : (
            <Button type="button" onClick={save}>
              Kaydet ve devam et
            </Button>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
