"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { Badge, Mono } from "@/components/ui";
import type { ApplicantSessionState } from "./EmployerStateContext";

export function ApplicantCvPreview({ applicant }: { applicant: ApplicantSessionState }) {
  const { cv } = applicant;
  return (
    <article className="rounded-xl border border-cizgi bg-yuzey p-6 sm:p-8">
      <div className="border-b border-cizgi pb-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <Mono>{applicant.cvVersionLabel}</Mono>
            <h2 className="mt-1 font-display text-2xl font-bold text-murekkep">{applicant.fullName}</h2>
            <p className="text-sm text-soluk">
              {applicant.school} · {applicant.department}
            </p>
          </div>
          <Badge tone="petrol">Gönderilen sürüm</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-soluk">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={14} aria-hidden />
            {cv.city}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Mail size={14} aria-hidden />
            {cv.email}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone size={14} aria-hidden />
            {cv.phone}
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-6">
        <section>
          <Mono>Özet</Mono>
          <p className="mt-1.5 text-sm leading-relaxed text-murekkep">{cv.summary}</p>
        </section>

        <section>
          <Mono>Deneyim ve Stajlar</Mono>
          <div className="mt-2 space-y-4">
            {cv.experience.map((exp) => (
              <div key={`${exp.organization}-${exp.period}`} className="border-l-2 border-cizgi pl-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-murekkep">{exp.title}</p>
                  <span className="font-mono text-[11px] text-soluk">{exp.period}</span>
                </div>
                <p className="text-xs text-soluk">{exp.organization}</p>
                <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-murekkep">
                  {exp.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Mono>Eğitim</Mono>
          <div className="mt-2 space-y-2">
            {cv.education.map((edu) => (
              <div key={`${edu.school}-${edu.period}`} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-murekkep">{edu.school}</p>
                  <p className="text-xs text-soluk">
                    {edu.department}
                    {edu.note ? ` · ${edu.note}` : ""}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-soluk">{edu.period}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Mono>Beceriler</Mono>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {cv.skills.map((skill) => (
              <Badge key={skill} tone="notr">
                {skill}
              </Badge>
            ))}
          </div>
        </section>

        {cv.certificates.length > 0 && (
          <section>
            <Mono>Sertifikalar ve Eğitimler</Mono>
            <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-murekkep">
              {cv.certificates.map((cert) => (
                <li key={cert}>{cert}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
