import type { CvSectionKey } from "@/lib/types";

export const interactiveInput = " hover:border-petrol/60 focus-visible:ring-2 focus-visible:ring-petrol focus-visible:ring-offset-2";
export const textLink = "rounded-sm font-semibold text-petrol hover:underline underline-offset-4";

export function exampleName(name: string) {
  return /\(örnek\)\s*$/i.test(name) ? name : name + " (örnek)";
}

export function normalizeSearch(text: string) {
  return text.toLocaleLowerCase("tr-TR").normalize("NFKD").replace(/\p{M}/gu, "").replace(/ı/g, "i").trim();
}

export const cvSections: Record<CvSectionKey, string> = {
  genel: "Genel",
  ozet: "Özet",
  deneyim: "Deneyim",
  egitim: "Eğitim",
  beceriler: "Beceriler",
  sertifikalar: "Sertifikalar",
};
