export const interactiveInput = " hover:border-petrol/60 focus-visible:ring-2 focus-visible:ring-petrol focus-visible:ring-offset-2";
export const textLink = "rounded-sm font-semibold text-petrol hover:underline underline-offset-4";

/** Gerçek hesaplarda ad olduğu gibi gösterilir; örnek kayıtların adı zaten “(örnek)” etiketini taşır. */
export function exampleName(name: string) {
  return name.trim();
}

export function normalizeSearch(text: string) {
  return text.toLocaleLowerCase("tr-TR").normalize("NFKD").replace(/\p{M}/gu, "").replace(/ı/g, "i").trim();
}

export { cvSections } from "@/lib/labels";
