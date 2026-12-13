export const A_BASE = "/museum-education/ancient-animals";

export const A_CHAPTERS = [
  {
    n: 1 as const,
    href: `${A_BASE}/work`,
    title: "حيوانات تعمل",
    titleEn: "Working Animals",
  },
  {
    n: 2 as const,
    href: `${A_BASE}/caravan`,
    title: "جمل القافلة",
    titleEn: "Caravan Camel",
  },
];

export const aChapterFromPath = (p: string | null): 1 | 2 =>
  p && p.includes("/caravan") ? 2 : 1;
