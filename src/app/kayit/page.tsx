// SAHİBİ: Kişi 1 (Ömer) · G2-05
import type { Metadata } from "next";
import { Suspense } from "react";
import { KayitFormu } from "@/features/genel/HesapFormlari";

export const metadata: Metadata = { title: "Kayıt ol · ProofCV" };

export default function Page() {
  return (
    <Suspense>
      <KayitFormu />
    </Suspense>
  );
}
