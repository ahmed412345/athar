import { useTranslations } from "next-intl";
import "@/components/museum-map/museum-map.css";

export default function MapLoading() {
    const t = useTranslations("Map");
    return (
        <div className="atlas-page">
            <main className="map-loading" role="status" aria-live="polite">
                <i aria-hidden="true" />
                <span>{t("loading")}</span>
            </main>
        </div>
    );
}
