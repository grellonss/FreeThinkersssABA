import React, { useState } from "react";
import { ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";

// Foto del luogo. Se manca o non si carica lo diciamo, invece di mostrare la foto di un altro posto.
export function PlaceImage({ src, alt = "" }) {
    const { t } = useTranslation();
    const [brokenSrc, setBrokenSrc] = useState(null);

    if (!src || src === brokenSrc) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 text-sm text-gray-600 dark:text-gray-300">
                <ImageOff className="h-8 w-8" aria-hidden="true" />
                {t("photo_none")}
            </div>
        );
    }
    return <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" onError={() => setBrokenSrc(src)} />;
}
