"use client";

import { motion, useReducedMotion } from "motion/react";
import { DUR, EASE } from "@/components/motion";

export interface BarDatum {
  label: string;
  count: number;
  statusLabel?: string;
}

export function ApplicationBarChart({ items }: { items: BarDatum[] }) {
  const reduce = useReducedMotion();
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <div className="space-y-3.5" role="img" aria-label="İlan bazında başvuru sayıları grafiği">
      {items.map((item, idx) => {
        const pct = Math.round((item.count / max) * 100);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="min-w-0 truncate font-medium text-murekkep">{item.label}</span>
              <span className="shrink-0 text-xs font-semibold text-soluk tabular-nums">
                {item.count} başvuru
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-form-acik">
              <motion.div
                className="h-full rounded-full bg-kursun"
                initial={{ width: reduce ? `${pct}%` : 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: DUR.uzun, ease: EASE, delay: reduce ? 0 : idx * 0.06 }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
