export const BASE = "/museum-education";

export const CHAPTERS = [
  {
    n: 1 as const,
    slug: "mummification",
    href: `${BASE}/mummification`,
    title: "أسرار التحنيط",
    titleEn: "Secrets of Mummification",
  },
  {
    n: 2 as const,
    slug: "canopic-jars",
    href: `${BASE}/canopic-jars`,
    title: "أواني الأحشاء",
    titleEn: "Canopic Jars",
  },
];

export function chapterFromPath(pathname: string | null): 1 | 2 {
  return pathname && pathname.includes("canopic-jars") ? 2 : 1;
}
