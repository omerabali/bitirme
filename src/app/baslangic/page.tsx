"use client";
// SAHİBİ: Geliştirici A · Kısa sorular. Cevaplar profilde düzenlenebilir alan olarak saklanır ve eşleştirmede kullanılır.
// Soru metinleri kesinleşmedi: ilk soru sabit, diğerleri varsayılan (şehir, çalışma türü, uzaktan).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicShell } from "@/components/shell";
import { Button, Chip, Field, Mono, inputCls } from "@/components/ui";
import { setProfile } from "@/lib/actions";
import { update, useDemo } from "@/lib/store";
import type { CandidateProfile, WorkType } from "@/lib/types";

const ROLE_SUGGESTIONS = ["Ebe", "Hemşire", "Yazılım geliştirici", "Muhasebe", "Grafik tasarımcı"];
const CITY_SUGGESTIONS = ["Ankara", "İstanbul", "İzmir", "Kırklareli"];
const TYPES: [WorkType, string][] = [
  ["staj", "Staj"],
  ["tam-zamanli", "Tam zamanlı"],
  ["yari-zamanli", "Yarı zamanlı"],
];

export default function Baslangic() {
  const { state, ready } = useDemo();
  if (!ready) return <PublicShell>{null}</PublicShell>;
  return <OnboardingForm initial={state.profile} hasPlan={!!state.usage} />;
}

function OnboardingForm({ initial, hasPlan }: { initial?: CandidateProfile; hasPlan: boolean }) {
  const router = useRouter();
  // Profil varsa (ayarlardan "değiştir" ile gelindiğinde) form onunla başlar
  const [role, setRole] = useState(initial?.targetRole ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [types, setTypes] = useState<WorkType[]>(initial?.workTypes ?? ["staj"]);
  const [remote, setRemote] = useState(initial?.remoteOk ?? false);

  const toggle = (t: WorkType) => setTypes((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <PublicShell>
      <form
        className="mx-auto mt-6 max-w-xl space-y-8"
        onSubmit={(e) => {
          e.preventDefault();
          const reg = JSON.parse(sessionStorage.getItem("proofcv-kayit") ?? "{}");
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
        }}
      >
        <div>
          <Mono>Birkaç soru · sonra ayarlardan değiştirebilirsin</Mono>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight">Sana uygun ilanları bulalım.</h1>
        </div>

        <Field label="Hangi meslekte veya pozisyonda çalışmak istiyorsun?">
          <input className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Örneğin: Ebe" required />
          <div className="mt-2 flex flex-wrap gap-2">
            {ROLE_SUGGESTIONS.map((r) => (
              <Chip key={r} on={role === r} onClick={() => setRole(r)}>
                {r}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Hangi şehirde çalışmak istiyorsun?">
          <input className={inputCls} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Örneğin: Ankara" required />
          <div className="mt-2 flex flex-wrap gap-2">
            {CITY_SUGGESTIONS.map((c) => (
              <Chip key={c} on={city === c} onClick={() => setCity(c)}>
                {c}
              </Chip>
            ))}
          </div>
        </Field>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Ne tür bir iş arıyorsun?</legend>
          <div className="flex flex-wrap gap-2">
            {TYPES.map(([t, l]) => (
              <Chip key={t} on={types.includes(t)} onClick={() => toggle(t)}>
                {l}
              </Chip>
            ))}
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="h-4 w-4 accent-petrol" />
            Uzaktan çalışabileceğim ilanları da göster
          </label>
        </fieldset>

        <Button type="submit" disabled={!role.trim() || !city.trim() || types.length === 0} className="px-6 py-3">
          Devam et
        </Button>
      </form>
    </PublicShell>
  );
}
