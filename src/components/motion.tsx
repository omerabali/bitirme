"use client";
// Ortak animasyon parçaları. Bütün panellerde aynı süre ve eğriler kullanılsın diye buradan alın.
// Hepsi "hareketi azalt" ayarına uyar.
import { motion, MotionConfig, useReducedMotion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

/** Kök: "hareketi azalt" ayarında konum/ölçek animasyonları kapanır, sunucu ve istemci aynı çizer */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export const EASE = [0.22, 1, 0.36, 1] as const;
export const DUR = { kisa: 0.18, orta: 0.35, uzun: 0.6 } as const;

/** Sayfa veya bölüm girişinde aşağıdan yumuşak beliriş */
export function FadeIn({ delay = 0, y = 12, children, ...rest }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.orta, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Liste kapsayıcısı: içindeki StaggerItem'lar sırayla belirir */
export function Stagger({ gap = 0.05, children, ...rest }: HTMLMotionProps<"div"> & { gap?: number }) {
  return (
    <motion.div
      initial="gizli"
      animate="gorunur"
      variants={{ gizli: {}, gorunur: { transition: { staggerChildren: gap } } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div
      variants={{ gizli: { opacity: 0, y: 10 }, gorunur: { opacity: 1, y: 0, transition: { duration: DUR.orta, ease: EASE } } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Sayı: tabular rakamla yazılır. (Sayma animasyonu kaldırıldı: sayfa başına tek bir hareket anı ilkesi, DESIGN.md) */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string; duration?: number }) {
  return (
    <span className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

/** Dolan halka: CV puanı, profil tamamlama gibi 0–100 değerler için */
export function ScoreRing({ value, size = 96, stroke = 9, label }: { value: number; size?: number; stroke?: number; label?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = value >= 75 ? "var(--color-uyum)" : value >= 50 ? "var(--color-kursun)" : "var(--color-eksik)";
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-cizgi)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 1, ease: EASE }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-2xl font-extrabold leading-none">
          <CountUp value={value} />
        </div>
        {label && <div className="mt-0.5 text-[11px] text-soluk">{label}</div>}
      </div>
    </div>
  );
}

/** İşaret dairesi: ProofCV’nin imzası. Boşken form gülü bir halka; dolunca kurşun kalemle doldurulmuş gibi
 *  içten dışa dolar. Bir ilan şartı CV’de kanıtlandığında, bir aşama geçildiğinde veya menüde seçili sayfada kullanılır. */
export function Isaret({ dolu, size = 16, soluk = false, delay = 0, className = "" }: { dolu: boolean; size?: number; soluk?: boolean; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ring = soluk ? "border-kursun-cizgi" : dolu ? "border-murekkep" : "border-form";
  return (
    <span aria-hidden className={`relative inline-grid shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-200 ${ring} ${className}`} style={{ width: size, height: size }}>
      <motion.span
        className="absolute inset-[1.5px] rounded-full bg-murekkep"
        initial={false}
        animate={{ scale: dolu ? 1 : 0, opacity: dolu ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.32, ease: EASE, delay: dolu ? delay : 0 }}
      />
    </span>
  );
}

/** Dolan yatay çubuk */
export function ProgressBar({ value, tone = "kursun" }: { value: number; tone?: "kursun" | "uyum" | "eksik" }) {
  const bg = { kursun: "bg-kursun", uyum: "bg-uyum", eksik: "bg-eksik" }[tone];
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-kursun-acik" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className={`h-full rounded-full ${bg}`}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: EASE }}
      />
    </div>
  );
}
