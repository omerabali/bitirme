"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDemo } from "@/lib/store";

/** Aday sayfaları: profil veya plan yoksa ilgili adıma gönderir. `ok` true olana kadar içerik çizmeyin. */
export function useCandidateGuard() {
  const router = useRouter();
  const demo = useDemo();
  const { state, ready } = demo;
  const target = !ready ? null : !state.profile ? "/baslangic" : !state.usage ? "/plan" : null;
  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);
  return { ...demo, ok: ready && !target };
}
