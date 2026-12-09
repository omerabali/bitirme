"use client";
// Kayıt ve giriş: solda form, sağda ürün görseli
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { EASE } from "@/components/motion";
import { Logo } from "@/components/ui";
import { BrowserFrame, MiniIlan } from "./UrunEkranlari";

export function AuthSplit({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Link href="/" aria-label="ProofCV ana sayfa">
          <Logo />
        </Link>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mx-auto my-auto w-full max-w-sm py-10"
        >
          {children}
        </motion.div>
      </div>
      <aside className="relative hidden overflow-hidden bg-murekkep lg:flex lg:flex-col lg:justify-center lg:px-14">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(600px_400px_at_80%_10%,rgba(255,225,90,.25),transparent_60%)]" />
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          className="relative"
        >
          <p className="font-display text-3xl font-bold leading-tight text-white">
            Her ilanda <span className="text-fosfor">neden uyduğunu</span> gör.
          </p>
          <div className="text-white/70 [&_p]:text-white/70">{aside}</div>
          <BrowserFrame url="proofcv.app/aday/ilan" className="mt-8 max-w-md">
            <MiniIlan />
          </BrowserFrame>
        </motion.div>
      </aside>
    </div>
  );
}
