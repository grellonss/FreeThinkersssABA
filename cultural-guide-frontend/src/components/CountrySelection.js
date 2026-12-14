import React from "react";
import { ArrowLeft, ArrowRight, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countryTheme } from "../theme";

const DESTINATIONS = [
    {
        country: "IT",
        city: "Camerino",
        name: "country_italy",
        tag: "country_italy_tag",
        desc: "country_italy_desc",
        dest: "country_it_dest",
        community: "country_it_community",
        assets: "country_it_assets",
        alt: "Camerino",
    },
    {
        country: "CH",
        city: "Olten",
        name: "country_switzerland",
        tag: "country_switzerland_tag",
        desc: "country_switzerland_desc",
        dest: "country_ch_dest",
        community: "country_ch_community",
        assets: "country_ch_assets",
        alt: "Alte Holzbrücke, Olten",
        comingSoon: true,
    },
];

export function CountrySelection({ onSelectCountry, onBack }) {
    const { t } = useTranslation();

    return (
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
            {onBack && (
                <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                    <ArrowLeft className="h-4 w-4" />
                    {t("home_back")}
                </button>
            )}
            <header className="text-center">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white [text-wrap:balance]">
                    {t("country_welcome_title")}
                </h1>
                <p className="mx-auto mt-2 max-w-2xl text-base text-gray-600 dark:text-gray-300">{t("country_welcome_desc")}</p>
            </header>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                {DESTINATIONS.map((d) => {
                    const theme = countryTheme(d.country);
                    return (
                        <div key={d.country} className="relative flex">
                            {d.comingSoon && (
                                <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-gray-900 dark:bg-white px-5 py-3 text-base font-semibold text-white dark:text-gray-900 shadow-lg">
                                    {t("country_coming_soon")}
                                </span>
                            )}
                            <button
                                type="button"
                                disabled={d.comingSoon}
                                aria-disabled={d.comingSoon}
                                onClick={() => onSelectCountry(d.country, d.city)}
                                className={`group flex w-full flex-col overflow-hidden disabled:pointer-events-none disabled:select-none disabled:blur-sm rounded-3xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-left shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-4 ${theme.hoverBorder} ${theme.ring}`}
                            >
                                <div className="relative h-40 w-full overflow-hidden sm:h-56">
                                    <img src={theme.image} alt={d.alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                                    <div className="absolute bottom-3 left-4 right-4 text-white">
                                        <p className="text-sm font-medium text-white/85">{theme.flag} {theme.label}</p>
                                        <h2 className="text-2xl font-bold">{t(d.name)}</h2>
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col p-5">
                                    <p className="text-[15px] text-gray-600 dark:text-gray-300">{t(d.desc)}</p>
                                    <ul className="mt-4 mb-5 space-y-2 text-sm text-gray-700 dark:text-gray-300">
                                        <li className="flex gap-2"><MapPin className={`h-4 w-4 flex-shrink-0 mt-0.5 ${theme.text}`} /><span><strong>{t("country_dest_label")}:</strong> {t(d.dest)}</span></li>
                                        <li className="flex gap-2"><GraduationCap className={`h-4 w-4 flex-shrink-0 mt-0.5 ${theme.text}`} /><span><strong>{t("country_uni_label")}:</strong> {t(d.community)}</span></li>
                                        <li className="flex gap-2"><Sparkles className={`h-4 w-4 flex-shrink-0 mt-0.5 ${theme.text}`} /><span><strong>{t("country_assets_label")}:</strong> {t(d.assets)}</span></li>
                                    </ul>
                                    <span className={`mt-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${theme.solid}`}>
                                        {t(d.country === "IT" ? "country_italy_btn" : "country_switzerland_btn")}
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </span>
                                </div>
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default CountrySelection;
