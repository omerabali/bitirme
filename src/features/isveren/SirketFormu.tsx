"use client";
// SAHİBİ: Kişi 3 (Murat) · Şirket profili (S-15; I2-01, I2-02). Yeni işverenin zorunlu ilk adımı.
import { CheckCircle2, Globe, Loader2, MapPin, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Avatar, PageHeader, SectionCard } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { Badge, Button, Field, Notice, inputCls } from "@/components/ui";
import type { Company } from "@/lib/types";
import { saveCompany } from "./sunucu";

export function SirketFormu({ company }: { company: Company | null }) {
  const router = useRouter();
  const first = !company;
  const [form, setForm] = useState({
    name: company?.name ?? "",
    sector: company?.sector ?? "",
    city: company?.city ?? "",
    description: company?.about ?? "",
    website: company?.website ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFields({});
    setSaved(false);
    start(async () => {
      const r = await saveCompany({ name: form.name, sector: form.sector, city: form.city, about: form.description, website: form.website });
      if (!r.ok) {
        setError(r.error);
        setFields(r.fields ?? {});
        return;
      }
      if (r.data.created) router.push("/isveren?hosgeldin=1");
      else setSaved(true);
    });
  };

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow={first ? "İlk adım" : "Kurum bilgileri"}
        title={first ? "Kurumunu tanıt" : "Şirket profili"}
        description={
          first
            ? "İlan yayımlamadan önce kurum bilgilerini doldur. Adaylar ilan kartlarında bu adı ve şehri görür; sonra değiştirebilirsin."
            : "Adayların ilanlarınızda gördüğü kurum bilgileri. Ad değişikliği bütün ilanlarına ve aday tarafındaki kartlara yansır."
        }
      />
      {error && <Notice tone="hata">{error}</Notice>}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionCard title="Aday görünümü">
            <div className="flex flex-col items-start gap-3">
              <Avatar name={form.name || "Kurum"} size={64} />
              <div>
                <h2 className="font-display text-lg font-bold text-murekkep">{form.name || "Kurum adı"}</h2>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-soluk">
                  <MapPin size={14} aria-hidden />
                  {[form.sector, form.city].filter(Boolean).join(" · ") || "Sektör · Şehir"}
                </p>
              </div>
              <Badge tone="uyum">İlan yayımlamak ücretsiz</Badge>
              {form.description && (
                <p className="text-sm leading-relaxed text-murekkep">{form.description}</p>
              )}
              {form.website && (
                <p className="inline-flex items-center gap-1.5 break-all text-xs text-petrol">
                  <Globe size={14} className="shrink-0" aria-hidden />
                  {form.website}
                </p>
              )}
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-8">
          <SectionCard title="Kurum bilgilerini düzenle">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Şirket / Kurum adı" error={fields.name}>
                <input
                  className={inputCls}
                  maxLength={100}
                  aria-invalid={!!fields.name || undefined}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sektör" error={fields.sector}>
                  <input
                    className={inputCls}
                    placeholder="Örneğin: Sağlık"
                    value={form.sector}
                    onChange={(e) => setForm({ ...form, sector: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Şehir" error={fields.city}>
                  <input
                    className={inputCls}
                    placeholder="Örneğin: Ankara"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </Field>
              </div>

              <Field label="Kısa tanıtım" hint={`Adayların kurumu tanıması için 1–2 cümle · ${form.description.length}/300`} error={fields.about}>
                <textarea
                  className={inputCls}
                  rows={3}
                  maxLength={300}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>

              <Field label="Web adresi (isteğe bağlı)" error={fields.website}>
                <input
                  type="url"
                  className={inputCls}
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://ornek-kurum.example"
                />
              </Field>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button type="submit" disabled={pending} aria-busy={pending}>
                  {pending ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Save size={15} aria-hidden />}
                  {first ? "Kaydet ve panele geç" : "Kaydet"}
                </Button>
                {saved && (
                  <span role="status" className="inline-flex items-center gap-1.5 text-sm font-semibold text-uyum">
                    <CheckCircle2 size={16} aria-hidden />
                    Kaydedildi
                  </span>
                )}
              </div>
            </form>
          </SectionCard>
        </div>
      </div>
    </FadeIn>
  );
}
