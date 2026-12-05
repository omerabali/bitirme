"use client";

import { CheckCircle2, Globe, MapPin, Save } from "lucide-react";
import { useState } from "react";
import { Avatar, PageHeader, SectionCard } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { Badge, Button, Field, inputCls } from "@/components/ui";
import { useEmployerState } from "@/features/isveren/EmployerStateContext";

export default function SirketProfiliPage() {
  const { companyProfile, updateCompanyProfile } = useEmployerState();

  const [form, setForm] = useState(companyProfile);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyProfile({
      name: form.name.trim() || companyProfile.name,
      sector: form.sector.trim() || companyProfile.sector,
      city: form.city.trim() || companyProfile.city,
      description: form.description.trim(),
      website: form.website.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="Kurum bilgileri"
        title="Şirket profili"
        description="Adayların ilanlarınızda gördüğü kurum bilgilerini güncelleyin. Değişiklikler bu oturumda geçerlidir."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionCard title="Aday görünümü">
            <div className="flex flex-col items-start gap-3">
              <Avatar name={form.name} size={64} />
              <div>
                <h2 className="font-display text-lg font-bold text-murekkep">{form.name}</h2>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-soluk">
                  <MapPin size={14} aria-hidden />
                  {form.sector} · {form.city}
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
              <Field label="Şirket / Kurum adı">
                <input
                  className={inputCls}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sektör">
                  <input
                    className={inputCls}
                    value={form.sector}
                    onChange={(e) => setForm({ ...form, sector: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Şehir">
                  <input
                    className={inputCls}
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </Field>
              </div>

              <Field label="Kısa tanıtım" hint="Adayların kurumu tanıması için 1–2 cümle.">
                <textarea
                  className={inputCls}
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>

              <Field label="Web adresi">
                <input
                  type="url"
                  className={inputCls}
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://ornek-kurum.example"
                />
              </Field>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button type="submit">
                  <Save size={15} aria-hidden />
                  Kaydet
                </Button>
                {saved && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-uyum">
                    <CheckCircle2 size={16} aria-hidden />
                    Bu oturum için kaydedildi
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
