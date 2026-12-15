import React, { useState, useEffect } from 'react';
import { X, MapPin, Clock, Phone, Globe, Mail, Navigation, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { countryTheme } from '../theme';
import { formatOpeningHours } from '../utils/openingHours';
import { PlaceImage } from './ui_components/PlaceImage';

const theme = countryTheme();

const InfoRow = ({ icon: Icon, label, children }) => (
    <div className="flex items-start gap-3 rounded-xl bg-gray-50 dark:bg-gray-800 p-4">
        <Icon className={`mt-1 h-4 w-4 flex-shrink-0 ${theme.text}`} aria-hidden="true" />
        <div className="min-w-0 flex-1 text-base text-gray-800 dark:text-gray-200">
            <p className="text-sm text-gray-600 dark:text-gray-300">{label}</p>
            {children}
        </div>
    </div>
);

const LINK = `break-words font-semibold underline underline-offset-4 ${theme.text}`;

export function SwipeCarouselDetail({ item, onClose }) {
    const { t, i18n } = useTranslation();
    const [photo, setPhoto] = useState(0);
    const [broken, setBroken] = useState([]);

    // Esc chiude il dettaglio, come le altre finestre dell'app
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const current = item.images[photo];
    const hours = formatOpeningHours(item.openingHours, i18n.language, t);
    const shown = [current, item.genericImage].find((image) => image && !broken.includes(image.url));
    const credit = shown && [shown.author, shown.license].filter(Boolean).join(", ");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="place-title"
                className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-y-auto rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-lg md:flex-row"
            >
                <button
                    type="button"
                    autoFocus
                    onClick={onClose}
                    className="absolute right-4 top-4 z-20 rounded-xl bg-black/60 p-3 text-white transition-colors hover:bg-black/80"
                    aria-label={t('carousel_close')}
                >
                    <X className="h-5 w-5" />
                </button>

                {/* Foto */}
                <div className="w-full flex-shrink-0 md:w-1/2">
                    <div className={`aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800 ${shown ? "" : "max-h-40 w-full md:max-h-none"}`}>
                        <PlaceImage srcs={current ? [current.url] : []} generic={item.genericImage?.url} category={item.category} alt={item.title} onBroken={(url) => setBroken((urls) => [...urls, url])} />
                    </div>
                    {credit && (
                        <p className="px-4 pt-2 text-sm text-gray-500 dark:text-gray-400">
                            {t("details_photo")}{" "}
                            {shown.page ? <a href={shown.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{credit}</a> : credit}
                        </p>
                    )}
                    {item.images.length > 1 && (
                        <div className="flex flex-wrap gap-2 p-4">
                            {item.images.map((image, i) => (
                                <button
                                    key={image.url}
                                    type="button"
                                    onClick={() => setPhoto(i)}
                                    aria-label={t("details_show_photo", { n: i + 1 })}
                                    aria-pressed={i === photo}
                                    className={`h-16 w-20 overflow-hidden rounded-xl border-2 ${i === photo ? "border-navy dark:border-accent" : "border-transparent"}`}
                                >
                                    <img src={image.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Informazioni */}
                <div className="flex w-full flex-col gap-4 p-5 md:w-1/2 md:p-8">
                    <div className="md:pr-12">
                        <p className={`text-base font-semibold ${theme.text}`}>{t(`cat_${item.type}`, item.type)}</p>
                        <h2 id="place-title" className="mt-1 text-2xl font-semibold leading-tight text-gray-900 dark:text-white">{item.title}</h2>
                    </div>

                    {item.notice && (
                        <p className="flex gap-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-base text-amber-900 dark:text-amber-200">
                            <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                            {item.notice}
                        </p>
                    )}

                    {item.description && <p className="max-w-[60ch] whitespace-pre-line text-base text-gray-600 dark:text-gray-300">{item.description}</p>}

                    <div className="space-y-2">
                        {item.location && <InfoRow icon={MapPin} label={t('details_address')}>{item.location}</InfoRow>}
                        {hours.length > 0 && (
                            <InfoRow icon={Clock} label={t('details_hours')}>
                                {hours.map((line) => <p key={line}>{line}</p>)}
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t("details_hours_note")}</p>
                            </InfoRow>
                        )}
                        {item.phone && <InfoRow icon={Phone} label={t('details_phone')}><a className={LINK} href={`tel:${item.phone.replace(/\s/g, "")}`}>{item.phone}</a></InfoRow>}
                        {item.email && <InfoRow icon={Mail} label={t('details_email')}><a className={LINK} href={`mailto:${item.email}`}>{item.email}</a></InfoRow>}
                        {item.website && (
                            <InfoRow icon={Globe} label={t('details_website')}>
                                <a className={LINK} href={item.website} target="_blank" rel="noopener noreferrer">{new URL(item.website).hostname.replace(/^www\./, "")}</a>
                            </InfoRow>
                        )}
                    </div>

                    {item.sourceUrl && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {t("details_source")}{" "}
                            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{item.sourceName}</a>
                            {item.checkedOn && <> · {t("details_as_of", { date: new Date(item.checkedOn).toLocaleDateString(i18n.language, { dateStyle: "long" }) })}</>}
                        </p>
                    )}

                    {(item.latitude != null || item.location) && (
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.latitude != null ? `${item.latitude},${item.longitude}` : `${item.title} ${item.location}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`mt-auto inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${theme.solid}`}
                        >
                            <Navigation className="h-4 w-4" aria-hidden="true" />
                            {t('carousel_directions')}
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
