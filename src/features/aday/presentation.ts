export const interactiveInput = " hover:border-soluk focus-visible:ring-2 focus-visible:ring-form focus-visible:ring-offset-2";
export const textLink = "rounded-sm font-semibold text-murekkep underline decoration-form/0 decoration-[1.5px] underline-offset-4 transition-[text-decoration-color] hover:decoration-form";

/** Gerçek hesaplarda ad olduğu gibi gösterilir; örnek kayıtların adı zaten “(örnek)” etiketini taşır. */
export function exampleName(name: string) {
  return name.trim();
}

export function normalizeSearch(text: string) {
  return text.toLocaleLowerCase("tr-TR").normalize("NFKD").replace(/\p{M}/gu, "").replace(/ı/g, "i").trim();
}

export { cvSections } from "@/lib/labels";
