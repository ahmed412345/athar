import {
  Reem_Kufi,
  IBM_Plex_Sans_Arabic,
  Noto_Sans_Egyptian_Hieroglyphs,
} from "next/font/google";

export const meDisplayFont = Reem_Kufi({
  subsets: ["arabic", "latin"],
  weight: ["500", "700"],
  variable: "--font-me-display",
  display: "swap",
});

export const meBodyFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "600"],
  variable: "--font-me-body",
  display: "swap",
});

export const meHieroFont = Noto_Sans_Egyptian_Hieroglyphs({
  subsets: ["egyptian-hieroglyphs", "latin"],
  weight: "400",
  variable: "--font-me-hiero",
  display: "swap",
});

export const ME_FONT_CLASSES = `${meDisplayFont.variable} ${meBodyFont.variable}`;
export const ME_GOLD_FONT_CLASSES = `${meDisplayFont.variable} ${meBodyFont.variable} ${meHieroFont.variable}`;
