"use client";
// Ortak animasyon parçaları. Bütün panellerde aynı süre ve eğriler kullanılsın diye buradan alın.
// Hepsi "hareketi azalt" ayarına uyar.
import { animate, motion, MotionConfig, useInView, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/** Kök: "hareketi azalt" ayarında konum/ölçek animasyonları kapanır; sunucu ve istemci aynı çizer */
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

/** Görünür olunca 0'dan hedefe sayan sayı */
export function CountUp({ value, suffix = "", duration = 0.9 }: { value: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      if (ref.current) ref.current.textContent = `${value}${suffix}`;
      return;
    }
    const c = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => c.stop();
  }, [inView, value, duration, reduce, suffix]);
  return (
    <span ref={ref} className="tabular-nums">
      {0}
      {suffix}
    </span>
  );
}

/** Dolan halka: CV puanı, profil tamamlama gibi 0–100 değerler için */
export function ScoreRing({ value, size = 96, stroke = 9, label }: { value: number; size?: number; stroke?: number; label?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = value >= 75 ? "var(--color-uyum)" : value >= 50 ? "var(--color-petrol)" : "var(--color-eksik)";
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
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-2xl font-bold leading-none">
          <CountUp value={value} />
        </div>
        {label && <div className="mt-0.5 text-[11px] text-soluk">{label}</div>}
      </div>
    </div>
  );
}

/** Dolan yatay çubuk */
export function ProgressBar({ value, tone = "petrol" }: { value: number; tone?: "petrol" | "uyum" | "eksik" }) {
  const bg = { petrol: "bg-petrol", uyum: "bg-uyum", eksik: "bg-eksik" }[tone];
  return (
    <div className="h-2 overflow-hidden rounded-full bg-kagit" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className={`h-full rounded-full ${bg}`}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: EASE }}
      />
    </div>
  );
}
