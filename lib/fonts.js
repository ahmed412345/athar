import {
    Cormorant_Garamond,
    Manrope,
    Noto_Kufi_Arabic,
} from "next/font/google";

export const serif = Cormorant_Garamond({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    style: ["normal", "italic"],
    display: "swap",
});
export const sans = Manrope({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600"],
    display: "swap",
});
export const arabic = Noto_Kufi_Arabic({
    subsets: ["arabic"],
    weight: ["300", "400", "500", "600"],
    display: "swap",
});
