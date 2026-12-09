"use client";
// Kayıt ve giriş: solda form, sağda ürünün imza gösterimi (örnek veri)
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { EASE } from "@/components/motion";
import { Logo } from "@/components/ui";
import { CevapKagidi } from "./CevapKagidi";

export function AuthSplit({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.15fr]">
      <div className="flex flex-col bg-yuzey px-6 py-6 sm:px-12">
        <Link href="/" aria-label="ProofCV ana sayfa" className="self-start rounded-md">
          <Logo />
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mx-auto my-auto w-full max-w-sm py-10"
        >
          {children}
        </motion.div>
      </div>
      <aside className="relative hidden flex-col justify-center overflow-hidden border-l border-form-cizgi bg-form-acik px-14 py-12 lg:flex">
        <span aria-hidden className="zamanlama absolute inset-y-10 right-0 w-[7px]" />
        <p className="font-display text-[40px] font-black leading-[0.98] tracking-[-0.03em] [font-stretch:76%]">
          İlan sorar, CV’n <span className="text-form">cevaplar.</span>
        </p>
        <div className="mt-3 max-w-md text-[15px] text-soluk">{aside}</div>
        <div className="mt-8 max-w-xl">
          <CevapKagidi />
        </div>
      </aside>
    </div>
  );
}
