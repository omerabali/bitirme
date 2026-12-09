// SAHİBİ: Kişi 1 (Ömer) · G2-05
import type { Metadata } from "next";
import { Suspense } from "react";
import { SifreSifirlaFormu } from "@/features/genel/HesapFormlari";

export const metadata: Metadata = { title: "Şifre sıfırla · ProofCV" };

export default function Page() {
  return (
    <Suspense>
      <SifreSifirlaFormu />
    </Suspense>
  );
}
