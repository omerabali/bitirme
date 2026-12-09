// SAHİBİ: Kişi 1 (Ömer) · G2-05
import type { Metadata } from "next";
import { Suspense } from "react";
import { GirisFormu } from "@/features/genel/HesapFormlari";

export const metadata: Metadata = { title: "Giriş yap · ProofCV" };

export default function Page() {
  return (
    <Suspense>
      <GirisFormu />
    </Suspense>
  );
}
