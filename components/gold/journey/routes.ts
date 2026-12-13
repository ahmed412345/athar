export const G_BASE = "/museum-education/eternal-gold";

export const G_CHAPTERS = [
  {
    n: 1 as const,
    href: `${G_BASE}/metal`,
    title: "ذهب الآلهة",
    titleEn: "Gold of the Gods",
  },
  {
    n: 2 as const,
    href: `${G_BASE}/mask`,
    title: "القناع الذهبي",
    titleEn: "The Golden Mask",
  },
];

export const gChapterFromPath = (p: string | null): 1 | 2 =>
  p && p.includes("/mask") ? 2 : 1;
