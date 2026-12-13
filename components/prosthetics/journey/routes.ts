export const P_BASE = "/museum-education/prosthetics";

export const P_CHAPTERS = [
  {
    n: 1 as const,
    href: `${P_BASE}/evolution`,
    title: "رحلة التحول",
    titleEn: "Journey of Evolution",
  },
  {
    n: 2 as const,
    href: `${P_BASE}/lab`,
    title: "مختبر الحركة",
    titleEn: "Motion Lab",
  },
];

export const pChapterFromPath = (p: string | null): 1 | 2 =>
  p && p.includes("/lab") ? 2 : 1;
