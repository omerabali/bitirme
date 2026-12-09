// SAHİBİ: Kişi 1 (Ömer) · G2-05
import type { Metadata } from "next";
import { Suspense } from "react";
import { YeniSifreFormu } from "@/features/genel/HesapFormlari";

export const metadata: Metadata = { title: "Yeni şifre · ProofCV" };

export default function Page() {
  return (
    <Suspense>
      <YeniSifreFormu />
    </Suspense>
  );
}
