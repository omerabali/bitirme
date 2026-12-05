"use client";

import { AuthSplit } from "@/features/genel/AuthSplit";
import { ButtonLink } from "@/components/ui";
import { useDemo } from "@/lib/store";

export default function Giris() {
  const { state, ready } = useDemo();
  const next = !ready ? "/aday" : !state.profile ? "/baslangic" : !state.usage ? "/plan" : "/aday";
  return (
    <AuthSplit
      aside={
        <p className="mt-4 text-[15px] leading-relaxed text-soluk">
          Aday tarafında CV, ilan ve takip durur. İşveren tarafında ilan yayımla, başvuruları gör.
        </p>
      }
    >
      <h1 className="font-display text-3xl font-bold">Giriş yap</h1>
      <p className="mt-2 text-soluk">Bu sürümde hazır iki yol var. Şifre sorulmaz.</p>
      <div className="mt-6 space-y-3">
        <ButtonLink href={next} className="w-full">
          Aday olarak devam et
        </ButtonLink>
        <ButtonLink href="/isveren" variant="ikincil" className="w-full">
          İşveren olarak devam et
        </ButtonLink>
      </div>
      <p className="mt-4 text-sm text-soluk">
        Hesabın yok mu?{" "}
        <ButtonLink href="/kayit" variant="sade">
          Kayıt ol
        </ButtonLink>
      </p>
    </AuthSplit>
  );
}
