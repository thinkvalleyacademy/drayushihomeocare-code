import { SITE } from "../site";

/** Physician structured data (LLD section 2.4). No rating markup from on-site reviews. */
export const physicianJsonLd = (base: string, lang: "hi" | "en") => ({
  "@context": "https://schema.org",
  "@type": "Physician",
  name: SITE.name,
  url: `${base}/${lang}/`,
  image: `${base}/og/default.png`,
  description: "Online homeopathic consultation by Dr. Ayushi Kanojia (BHMS, MD Homeopathy).",
  telephone: "+91-6390189753",
  email: SITE.email,
  areaServed: "India",
  sameAs: Object.values(SITE.social).filter((u) => !u.includes("PLACEHOLDER")),
});

export const breadcrumbJsonLd = (items: { name: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
});
