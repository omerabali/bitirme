"use client";
// SAHİBİ: Kişi 1 (Ömer) · Kısa sorular. Cevaplar profilde düzenlenebilir alan olarak saklanır ve eşleştirmede kullanılır.
import { Onboarding } from "@/features/genel/Onboarding";
import { useDemo } from "@/lib/store";

export default function Baslangic() {
  const { state, ready } = useDemo();
  if (!ready) return null;
  return <Onboarding initial={state.profile} hasPlan={!!state.usage} state={state} />;
}
