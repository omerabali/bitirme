"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { EASE } from "@/components/motion";
import { Badge, Button, Field, inputCls, Mono } from "@/components/ui";
import { interactiveInput } from "./presentation";

type Props = {
  before: string;
  question?: string;
  exampleAnswer?: string;
  suggested?: string;
  /** Kabul: yeni sürüm kaydedilirse true (sunucu işlemi olabilir) */
  onAccept: (text: string) => boolean | Promise<boolean>;
  onRetry?: () => void;
  acceptedMessage: string;
};

export function CvFindingFlow({ before, question, exampleAnswer, suggested, onAccept, onRetry, acceptedMessage }: Props) {
  const reduce = useReducedMotion();
  const [answer, setAnswer] = useState("");
  const [savingError, setSavingError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<"ask" | "fix" | "accepted" | "skipped">(question ? "ask" : "fix");
  const cleaned = answer.trim().replace(/\s+/g, " ");
  const sentence = cleaned ? cleaned[0].toLocaleUpperCase("tr-TR") + cleaned.slice(1) : "";
  const proposal = question ? sentence.replace(/[.!?]+$/, "") + "." : suggested ?? before;
  const hasAnswer = /[\p{L}\p{N}]/u.test(cleaned);

  return (
    <div className="mt-4 min-w-0 rounded-md border border-cizgi bg-kagit p-3">
      <Badge>Örnek akış</Badge>
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={step} className="mt-3 space-y-3"
          initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}>
          {step === "ask" && (
            <>
              <Mono>Ask AI</Mono>
              <Field label={question ?? "Cevabın"}>
                <textarea className={inputCls + interactiveInput} rows={3} maxLength={600} value={answer}
                  onChange={(event) => setAnswer(event.target.value)} placeholder="Yaptığın işleri kendi cümlelerinle yaz" />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setStep("fix")} disabled={!hasAnswer}>Cevabı gönder</Button>
                {exampleAnswer && <Button variant="ikincil" onClick={() => setAnswer(exampleAnswer)}>Örnek cevabı doldur</Button>}
                <Button variant="sade" onClick={() => setStep("skipped")}>Bu soruyu atla</Button>
              </div>
            </>
          )}
          {step === "fix" && (
            <>
              <Mono>Fix AI önerisi</Mono>
              <div className="grid gap-2">
                <div className="rounded-md border border-cizgi bg-yuzey p-3">
                  <p className="text-xs font-semibold text-soluk">Önceki</p><p className="mt-1 break-words text-sm">{before}</p>
                </div>
                <div className="rounded-md border border-kursun bg-yuzey p-3">
                  <p className="text-xs font-semibold text-kursun">Önerilen</p><p className="mt-1 break-words text-sm">{proposal}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button disabled={saving} aria-busy={saving} onClick={async () => {
                  setSaving(true);
                  setSavingError(false);
                  const accepted = await onAccept(proposal);
                  setSaving(false);
                  if (accepted) setStep("accepted"); else setSavingError(true);
                }}>{saving ? "Kaydediliyor…" : "Kabul et"}</Button>
                <Button variant="ikincil" onClick={() => setStep("skipped")}>Atla</Button>
                {question && <Button variant="sade" onClick={() => setStep("ask")}>Cevabı düzenle</Button>}
              </div>
            </>
          )}
          {step === "fix" && savingError && (
            <div role="alert" className="rounded-md border border-hata-cizgi bg-hata-acik p-3 text-sm text-hata">
              Öneri kaydedilemedi: CV başka bir yerde güncellenmiş veya ilan kapanmış olabilir. Öneriyi yeniden açıp tekrar dene.
              {onRetry && <Button variant="sade" onClick={onRetry}>Öneriye dön</Button>}
            </div>
          )}
          {step === "accepted" && <p role="status" className="break-words text-sm font-semibold text-uyum">{acceptedMessage}</p>}
          {step === "skipped" && <p role="status" className="text-sm text-soluk">Öneri atlandı.</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
