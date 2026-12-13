import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";
import { useTranslations } from "next-intl";
import Image from "next/image";

export default function Logo() {
    const t = useTranslations("Logo");
    return (
        <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-2 sm:gap-3"
            aria-label="Kemet Eye home"
        >
            <Image
                src="/logo.png"
                alt="Kemet Eye Logo"
                width={50}
                height={50}
                priority
                className="h-8 w-8 shrink-0 object-contain sm:h-13 sm:w-13"
            />
            <span className="min-w-0 leading-tight">
                <span
                    className="mm-serif block truncate text-base tracking-[0.06em] sm:text-lg sm:tracking-[0.08em] rtl:tracking-normal"
                    style={{ color: C.champagne }}
                >
                    Kemet Eye
                </span>
                <span
                    className="hidden text-[10px] uppercase tracking-[0.14em] rtl:tracking-normal sm:block"
                    style={{ color: C.gray }}
                >
                    {t("heritage")}
                </span>
            </span>
        </Link>
    );
}
