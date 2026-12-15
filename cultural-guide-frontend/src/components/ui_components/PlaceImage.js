import React, { useState } from "react";
import { Bed, CalendarDays, Footprints, Gift, Info, Landmark, MapPin, ShoppingBasket, Ticket, Trees, UtensilsCrossed } from "lucide-react";
import { useTranslation } from "react-i18next";

const ICONS = {
    "eat-and-drinks": UtensilsCrossed,
    "art-culture": Landmark,
    nature: Trees,
    routes: Footprints,
    itineraries: Footprints,
    events: CalendarDays,
    sleep: Bed,
    "typical-products": Gift,
    shopping: ShoppingBasket,
    "entertainment-leisure": Ticket,
    "recreation-fun": Ticket,
    services: Info,
};

// C'è sempre un'immagine: foto del luogo, poi foto generica dello stesso tipo (con etichetta), poi un'illustrazione che funziona anche senza rete.
export function PlaceImage({ srcs, generic, category, alt = "", onBroken }) {
    const { t } = useTranslation();
    const [broken, setBroken] = useState([]);
    const shown = [...srcs, generic].find((url) => url && !broken.includes(url));

    if (!shown) {
        const Icon = ICONS[category] || MapPin;
        return (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy to-[#2f4a7a] text-accent">
                <Icon className="h-1/3 w-1/3" strokeWidth={1.25} aria-hidden="true" />
            </div>
        );
    }
    const isGeneric = !srcs.includes(shown);
    return (
        <div className="relative h-full w-full">
            <img
                key={shown}
                src={shown}
                alt={isGeneric ? "" : alt}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={() => {
                    setBroken((urls) => [...urls, shown]);
                    onBroken?.(shown);
                }}
            />
            {isGeneric && <span className="absolute bottom-3 left-3 rounded-xl bg-black/70 px-2 py-1 text-sm text-white">{t("photo_generic")}</span>}
        </div>
    );
}
