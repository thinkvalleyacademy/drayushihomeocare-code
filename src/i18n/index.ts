import en from "./en.json";
import hi from "./hi.json";

export const LANGS = ["hi", "en"] as const;
export type Lang = (typeof LANGS)[number];
export type MessageKey = keyof typeof en;

const dict: Record<Lang, Record<MessageKey, string>> = { en, hi };

export const isLang = (v: unknown): v is Lang => v === "hi" || v === "en";
export const otherLang = (l: Lang): Lang => (l === "hi" ? "en" : "hi");
export const htmlLang = (l: Lang) => (l === "hi" ? "hi-IN" : "en-IN");
export const t = (lang: Lang, key: MessageKey): string => dict[lang][key];

/** getStaticPaths helper for pages under src/pages/[lang]/ */
export const langPaths = () => LANGS.map((lang) => ({ params: { lang } }));
