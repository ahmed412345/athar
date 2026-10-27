import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
    // هذا الـ matcher يضمن أن أي مسار يبدأ بـ ar أو en أو الجذر سيتم معالجته بواسطة next-intl
    matcher: ["/", "/(ar|en)/:path*"],
};
