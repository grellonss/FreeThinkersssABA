import React, { useEffect, useState } from "react";
import { SwipeCarouselDetail } from "./SwipeCarouselDetail";
import { MapView } from "./ui_components/MapView";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {
    ChevronLeft,
    ChevronRight,
    MapPin,
    Clock,
    Edit3,
    Filter,
    Tag,
    Compass
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { handleImageFallback } from '../services/imageResolver';
import { fetchEatAndDrinks } from "../services/EatAndDrinksService";
import { fetchArtAndCulture } from "../services/ArtAndCultureService";
import { fetchArticlesAndMagazines } from "../services/ArticlesAndMagazinesService";
import { fetchEconomicOperators } from "../services/EconomicOperatorsService";
import { fetchEvents } from "../services/EventsService";
import { fetchItineraries } from "../services/ItinerariesService";
import { fetchNature } from "../services/NatureService";
import { fetchPointsOfSale } from "../services/PointsOfSaleService";
import { fetchRecreationAndFun } from "../services/RecreationAndFunService";
import { fetchServices } from "../services/ServicesService";
import { fetchSleep } from "../services/SleepService";
import { fetchTypicalProducts } from "../services/TypicalProductsService";
import { countryTheme } from "../theme";
import { slidesFor } from "../utils/slidesFor";
import { mapCategoriesToEndpoints } from "../services/PoiToEnpointMapper";
import { fetchEntertainmentLeisure } from "../services/EntertainmentLeisureService";
import { fetchOrganizations } from "../services/OrganizationService";
import { fetchRoutes } from "../services/RoutesService";
import { fetchShopping } from "../services/ShoppingService";
import { fetchMap } from "../services/MapService";

const NextArrow = ({ onClick }) => (
    <button
        onClick={onClick}
        type="button"
        aria-label={i18n.t('carousel_next')}
        className={`absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full hidden sm:flex items-center justify-center border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-navy dark:text-accent transition-colors hover:border-navy dark:hover:border-accent`}
    >
        <ChevronRight className="w-6 h-6" />
    </button>
);

const PrevArrow = ({ onClick }) => (
    <button
        onClick={onClick}
        type="button"
        aria-label={i18n.t('carousel_prev')}
        className={`absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full hidden sm:flex items-center justify-center border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-navy dark:text-accent transition-colors hover:border-navy dark:hover:border-accent`}
    >
        <ChevronLeft className="w-6 h-6" />
    </button>
);

// Classi condivise tra card vera e segnaposto: stessa altezza, così la pagina non salta quando arrivano i dati
const CARD = "flex h-full w-full max-w-[420px] flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900";
const CARD_IMAGE = "relative aspect-[4/3] overflow-hidden bg-gray-200 dark:bg-gray-800";
const CARD_TITLE = "line-clamp-2 min-h-[2.75em] text-xl font-semibold leading-snug text-gray-900 dark:text-white";
const CARD_TEXT = "mt-2 line-clamp-3 min-h-[4.5em] text-base leading-normal text-gray-600 dark:text-gray-300";
const CARD_INFO = "mt-auto space-y-2 pt-4 text-sm text-gray-500 dark:text-gray-400";
const CARD_BUTTON = "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition-colors";
const PLACEHOLDER = "bg-gray-200 dark:bg-gray-800";

const CardSkeleton = () => (
    <div className={`${CARD} animate-pulse motion-reduce:animate-none`} aria-hidden="true">
        <div className={CARD_IMAGE} />
        <div className="flex flex-1 flex-col p-5">
            <div className={CARD_TITLE}><div className={`h-[1em] w-3/4 rounded ${PLACEHOLDER}`} /></div>
            <div className={CARD_TEXT}><div className={`h-[1em] w-full rounded ${PLACEHOLDER}`} /></div>
            <div className={CARD_INFO}>&nbsp;</div>
            <div className={`${CARD_BUTTON} ${PLACEHOLDER}`}>&nbsp;</div>
        </div>
    </div>
);

const ALL_CATEGORIES = [
    "eatanddrink",
    "entertainmentleisure",
    "artculture",
    "articles",
    "organizations",
    "routes",
    "shopping",
    "events",
    "nature",
    "services",
    "sleep",
    "typicalproducts"
];

export function SwipeCarousel({
    onViewDetails,
    onBack,
    municipality,
    user,
    preferences,
    activeCountry: propCountry,
    currentLanguage,
    onNavigateToPreferences
}) {
    const { t, i18n } = useTranslation();
    const effectiveLang = currentLanguage || i18n.language || "it";

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentSlide, setCurrentSlide] = useState(0);

    // Detail view state
    const [selectedItem, setSelectedItem] = useState(null);

    // Initial preference state from props or storage
    const [profileVector, setProfileVector] = useState(() => {
        if (preferences) return preferences;
        try {
            const raw = localStorage.getItem("cultural_guide_preferences");
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    });

    const [hasProfileVector, setHasProfileVector] = useState(() => {
        if (preferences) return true;
        return !!localStorage.getItem("cultural_guide_preferences");
    });

    // Toggle filter state
    const [showAllCategories, setShowAllCategories] = useState(false);

    // Active destination and country
    const activeCountry =
        propCountry ||
        (profileVector && profileVector.country) ||
        localStorage.getItem("cultural_guide_country") ||
        "CH";

    const isItalian = activeCountry === "IT";

    const displayCity =
        (profileVector && profileVector.municipality) ||
        municipality ||
        localStorage.getItem("cultural_guide_city") ||
        (isItalian ? "Camerino" : "Olten");

    // Coordinates for MapView
    const defaultLat = isItalian ? 43.1364 : 47.3522;
    const defaultLng = isItalian ? 13.0683 : 7.9077;
    const [centerLatitude, setCenterLatitude] = useState(defaultLat);
    const [centerLongitude, setCenterLongitude] = useState(defaultLng);
    const [markers, setMarkers] = useState([]);

    // Fetched POIs
    const [fetchedCardList, setFetchedCardList] = useState([]);

    // Le card si contano sullo spazio del carosello, non sulla finestra: con monitor esterno, zoom o Teams i due valori divergono
    const [carousel, setCarousel] = useState(null);
    const [carouselWidth, setCarouselWidth] = useState(window.innerWidth); // stima per il primo fotogramma, poi misura reale
    useEffect(() => {
        if (!carousel) return undefined;
        const observer = new ResizeObserver(([entry]) => setCarouselWidth(entry.contentRect.width));
        observer.observe(carousel);
        return () => observer.disconnect();
    }, [carousel]);
    const slidesToShow = slidesFor(carouselWidth);
    const isSingle = slidesToShow === 1;
    const settings = {
        dots: !isSingle,
        infinite: fetchedCardList.length > 2,
        speed: 400,
        slidesToShow,
        slidesToScroll: 1,
        centerMode: true,
        centerPadding: isSingle ? "32px" : "0px",
        nextArrow: <NextArrow />,
        prevArrow: <PrevArrow />,
        beforeChange: (_current, next) => setCurrentSlide(next),
    };

    // Refresh profile vector from backend if needed
    useEffect(() => {
        if (!user) return;
        const checkUserProfileVector = async () => {
            try {
                const userId = user.id || user.email;
                const response = await fetch(
                    `/api/eppoiapi/profile-vector/${encodeURIComponent(userId)}`,
                    {
                        method: "GET",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                    }
                );
                if (response.ok) {
                    const data = await response.json();
                    if (data && (data.selectedCategories || data.municipality)) {
                        setProfileVector(data);
                        setHasProfileVector(true);
                        localStorage.setItem("cultural_guide_preferences", JSON.stringify(data));
                    }
                }
            } catch (err) {
                console.warn("Preferences sync check note:", err);
            }
        };
        checkUserProfileVector();
    }, [user]);

    // Fetch POIs
    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            setError("");

            try {
                const municipalityToUse = displayCity
                    .replace(/^Com[m]?une\s+(di|de)\s+/i, '')
                    .replace(/^Gemeinde\s+/i, '')
                    .replace(/\s*\([A-Z]{2}\)$/, '')
                    .trim() || displayCity;

                let categoriesToFetch;
                if (showAllCategories) {
                    categoriesToFetch = ALL_CATEGORIES;
                } else if (profileVector && profileVector.selectedCategories && profileVector.selectedCategories.length > 0) {
                    categoriesToFetch = profileVector.selectedCategories;
                } else {
                    categoriesToFetch = ["artculture", "nature", "eatanddrink", "typicalproducts"];
                }

                const filteredEndpoints = mapCategoriesToEndpoints(categoriesToFetch);
                const filteredEndpointNames = filteredEndpoints.map(fn => fn.name);

                const servicesConfig = [
                    { fn: fetchEatAndDrinks },
                    { fn: fetchEntertainmentLeisure },
                    { fn: fetchArtAndCulture },
                    { fn: fetchArticlesAndMagazines },
                    { fn: fetchOrganizations },
                    { fn: fetchRoutes },
                    { fn: fetchShopping },
                    { fn: fetchEconomicOperators },
                    { fn: fetchEvents },
                    { fn: fetchItineraries },
                    { fn: fetchNature },
                    { fn: fetchPointsOfSale },
                    { fn: fetchRecreationAndFun },
                    { fn: fetchServices },
                    { fn: fetchSleep },
                    { fn: fetchTypicalProducts },
                ];

                const rawResults = await Promise.all(
                    servicesConfig.map(async (serviceEntry) => {
                        const fn = serviceEntry.fn;
                        const serviceName = fn?.name ?? 'unknown';

                        try {
                            if (!fn) return { service: serviceName, data: [] };

                            if (filteredEndpointNames.includes(serviceName)) {
                                // fn.length non conta i parametri con default: prima la lingua non veniva mai passata
                                const data = await fn(municipalityToUse, effectiveLang);
                                return { service: serviceName, data: data || [] };
                            }
                            return { service: serviceName, data: [] };
                        } catch (err) {
                            console.error(`Error in ${serviceName}:`, err);
                            return { service: serviceName, data: [], failed: true };
                        }
                    })
                );

                // Se nessuna categoria richiesta ha risposto, il problema è la connessione al server, non l'assenza di luoghi
                const requested = rawResults.filter((r) => filteredEndpointNames.includes(r.service));
                if (requested.length > 0 && requested.every((r) => r.failed)) {
                    setFetchedCardList([]);
                    setError(t("carousel_error_server"));
                    return;
                }

                const normalizeItem = (item, source, index) => ({
                    id: item.id ?? item.entityId ?? item._id ?? `${source}_${index}`,
                    title: item.title ?? item.entityName ?? item.name ?? item.nome ?? t('carousel_poi'),
                    description: item.description ?? item.descr ?? item.badgeText ?? null,
                    location: item.location ?? item.address ?? item.vicinity ?? displayCity,
                    image: item.image ?? item.imagePath ?? item.imageUrl ?? null,
                    type: item.type ?? item.category ?? source.replace(/^fetch/, '').toLowerCase(),
                    openingHours: item.openingHours ?? item.hours ?? null,
                    _raw: item,
                });

                const combined = rawResults.flatMap(({ service, data }) => {
                    const arr = Array.isArray(data) ? data : (data?.items ?? data?.locations ?? []);
                    if (!Array.isArray(arr)) return [];
                    return arr.map((item, index) => normalizeItem(item, service, index));
                });

                // Ogni categoria restituisce anche le card di base della città: teniamo la prima occorrenza di ogni id.
                const seen = new Set();
                setFetchedCardList(combined.filter((card) => !seen.has(card.id) && seen.add(card.id)));

            } catch (err) {
                console.error("Error loading POI data:", err);
                setError(t('carousel_error'));
            } finally {
                setLoading(false);
            }
        };

        loadAllData();
    }, [showAllCategories, displayCity, effectiveLang, profileVector, isItalian, t]);

    // Fetch Map markers
    useEffect(() => {
        if (!displayCity) return;
        const loadMarkersOnMap = async () => {
            try {
                const data = await fetchMap(displayCity, effectiveLang);
                if (data?.locations && data.locations.length > 0) {
                    const seen = new Set();
                    setMarkers(data.locations.filter((m) => !seen.has(m.id) && seen.add(m.id)));
                }
                if (data?.center?.latitude != null && data?.center?.longitude != null) {
                    setCenterLatitude(data.center.latitude);
                    setCenterLongitude(data.center.longitude);
                }
            } catch (err) {
                console.warn("Map marker fetch note:", err);
            }
        };
        loadMarkersOnMap();
    }, [displayCity, effectiveLang]);

    const onTogglePreferences = () => {
        setShowAllCategories((prev) => !prev);
    };

    const handleViewDetails = (poi) => {
        if (onViewDetails) {
            onViewDetails(poi);
        } else {
            setSelectedItem(poi);
        }
    };

    // Dates summary
    let datesSummary = null;
    if (profileVector?.startTime && profileVector?.endTime) {
        const long = new Date(profileVector.endTime) - new Date(profileVector.startTime) > 45 * 86400000;
        const fmt = (d) => new Date(d).toLocaleDateString(effectiveLang, long ? { month: "short", year: "numeric" } : { day: "numeric", month: "short" });
        datesSummary = `${fmt(profileVector.startTime)} – ${fmt(profileVector.endTime)}`;
    }
    const theme = countryTheme(activeCountry);

    const selectedCatKeys = (profileVector && profileVector.selectedCategories) || [];
    const categoriesList = selectedCatKeys.map(key => ({
        id: key,
        label: t(`cat_${key}`, key),
    }));

    // If user has no preferences yet
    if (hasProfileVector === false && !preferences) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-xl p-8 text-center border border-gray-100">
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-5 ${theme.soft}`}>
                        <Compass className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('profile_onboarding_title', 'Imposta il tuo Profilo')}</h2>
                    <p className="text-gray-600 text-base mb-6 leading-relaxed">
                        {t('profile_onboarding_subtitle', 'Definisci i tuoi interessi e le date del soggiorno per scoprire le migliori raccomandazioni.')}
                    </p>
                    <button
                        onClick={onNavigateToPreferences}
                        className={`w-full py-4 px-6 font-semibold text-base rounded-xl flex items-center justify-center gap-2 ${theme.solid}`}
                    >
                        <Edit3 className="w-4 h-4" />
                        <span>{t('dashboard_card1_btn', 'Compila Profilo & Preferenze')}</span>
                    </button>
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="mt-4 text-sm font-semibold text-gray-500 hover:text-gray-700 underline"
                        >
                            {t('carousel_back_dashboard', 'Torna alla Dashboard')}
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full overflow-x-hidden py-6 sm:py-8">
            {selectedItem && <SwipeCarouselDetail item={selectedItem} onClose={() => setSelectedItem(null)} />}

            <div className={`transition-all duration-300 ${selectedItem ? "pointer-events-none opacity-40" : ""}`}>
                {/* INTESTAZIONE COMPATTA */}
                <header className="mx-auto max-w-6xl px-4 sm:px-6">
                    {onBack && (
                        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-base text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                            <ChevronLeft className="h-4 w-4" />
                            {t("home_back")}
                        </button>
                    )}
                    <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
                        {t("carousel_title", { city: displayCity })}
                    </h1>
                    <p className="mt-1 max-w-[60ch] text-base text-gray-600 dark:text-gray-300">
                        {loading ? t("loadingSpinner_loading") : !error && t("carousel_count", { count: fetchedCardList.length })}
                        {datesSummary && <>{!error && " · "}{datesSummary}</>}
                    </p>

                    {categoriesList.length > 0 && (
                        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                            {categoriesList.map((cat) => (
                                <span key={cat.id} className={`flex-shrink-0 rounded-xl px-3 py-2 text-base ${theme.soft}`}>
                                    {cat.label}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={onNavigateToPreferences}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${theme.solid}`}
                        >
                            <Edit3 className="h-4 w-4" />
                            {t("carousel_edit_prefs")}
                        </button>
                        <button
                            type="button"
                            onClick={onTogglePreferences}
                            aria-pressed={showAllCategories}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-base text-gray-700 dark:text-gray-200"
                        >
                            <Filter className="h-4 w-4" />
                            {showAllCategories ? t("carousel_show_mine") : t("carousel_show_all")}
                        </button>
                    </div>
                </header>

                {error && !loading && (
                    <p className="mx-4 my-6 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-5 text-center text-base text-red-800 dark:text-red-200 sm:mx-auto sm:max-w-3xl">
                        {error}
                    </p>
                )}

                {/* CAROSELLO */}
                {!error && (loading || fetchedCardList.length > 0) && (
                    <div className="relative mt-4 mb-10" aria-busy={loading}>
                        <p className="mx-auto max-w-6xl px-4 text-right text-sm text-gray-500 dark:text-gray-400 sm:px-6" aria-live="polite">
                            {loading ? <span className="sr-only">{t("loadingSpinner_loading")}</span> : `${currentSlide + 1} / ${fetchedCardList.length}`}&nbsp;
                        </p>
                        <style>
                            {`
                                .carousel-full-width .slick-list { overflow: hidden; padding-top: 16px !important; padding-bottom: 16px !important; }
                                .carousel-full-width .slick-track { display: flex !important; align-items: stretch !important; }
                                .carousel-full-width .slick-slide { padding: 0 8px; transition: opacity .3s, transform .3s; opacity: .45; transform: scale(.94); height: auto; }
                                .carousel-full-width .slick-slide > div { height: 100%; display: flex; justify-content: center; }
                                .carousel-full-width .slick-slide.slick-center, .carousel-full-width .slick-slide.slick-current { opacity: 1 !important; transform: none !important; }
                                .carousel-full-width .slick-dots { bottom: -24px; }
                                .carousel-full-width .slick-dots li button:before { font-size: 8px; color: #181b3a; opacity: .3; }
                                .dark .carousel-full-width .slick-dots li button:before { color: #5ee7f0; }
                                .carousel-full-width .slick-dots li.slick-active button:before { opacity: 1; }
                                @media (prefers-reduced-motion: reduce) { .carousel-full-width .slick-slide { transition: none; } }
                            `}
                        </style>
                        <div ref={setCarousel} className="carousel-full-width relative mx-auto w-full max-w-7xl sm:px-4 md:px-8">
                            {loading ? (
                                <div className={`flex py-4 ${isSingle ? "px-8" : ""}`}>
                                    {Array.from({ length: slidesToShow }, (_, i) => (
                                        <div key={i} className="flex flex-1 justify-center px-2"><CardSkeleton /></div>
                                    ))}
                                </div>
                            ) : (
                            <Slider {...settings}>
                                {fetchedCardList.map((card) => (
                                    <div key={card.id} className="flex h-full w-full justify-center outline-none">
                                        <article className={CARD}>
                                            <div className={CARD_IMAGE}>
                                                <img
                                                    alt=""
                                                    src={card.image}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                    onError={(e) => handleImageFallback(e, card.title, displayCity, activeCountry)}
                                                />
                                                <span className={`absolute left-3 top-3 rounded-xl bg-white dark:bg-gray-900 px-3 py-1 text-sm font-semibold ${theme.text}`}>
                                                    {t(`cat_${String(card.type).replace(/-/g, "")}`, card.type)}
                                                </span>
                                            </div>
                                            <div className="flex flex-1 flex-col p-5">
                                                <h2 className={CARD_TITLE}>{card.title}</h2>
                                                <p className={CARD_TEXT}>{card.description || t("details_noDescription")}</p>
                                                <div className={CARD_INFO}>
                                                    {card.location && (
                                                        <p className="flex items-center gap-2"><MapPin className={`h-4 w-4 flex-shrink-0 ${theme.text}`} /><span className="truncate">{card.location}</span></p>
                                                    )}
                                                    {card.openingHours && (
                                                        <p className="flex items-center gap-2"><Clock className={`h-4 w-4 flex-shrink-0 ${theme.text}`} /><span>{card.openingHours}</span></p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleViewDetails(card)}
                                                    className={`${CARD_BUTTON} ${theme.solid}`}
                                                >
                                                    {t("carousel_view_details")}
                                                    <ChevronRight className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </article>
                                    </div>
                                ))}
                            </Slider>
                            )}
                        </div>
                    </div>
                )}

                {!loading && !error && fetchedCardList.length === 0 && (
                    <div className="mx-4 my-8 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 px-5 py-14 text-center sm:mx-auto sm:max-w-2xl">
                        <Tag className="mx-auto h-10 w-10 text-gray-400" />
                        <h2 className="mt-3 text-xl font-semibold text-gray-900 dark:text-white">{t("carousel_empty_title")}</h2>
                        <p className="mx-auto mt-1 max-w-sm text-base text-gray-600 dark:text-gray-300">{t("carousel_empty_desc", { city: displayCity })}</p>
                        <button type="button" onClick={onTogglePreferences} className={`mt-4 rounded-xl px-4 py-3 text-base font-semibold ${theme.solid}`}>
                            {t("carousel_show_all")}
                        </button>
                    </div>
                )}

                {/* MAPPA */}
                <section className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t("carousel_interactive_map")}</h2>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {markers.length > 0 ? t("carousel_map_count", { n: markers.length }) : t("loadingSpinner_loading")}
                        </span>
                    </div>
                    <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                        <MapView
                            locations={markers}
                            center={{ latitude: centerLatitude, longitude: centerLongitude }}
                            zoom={13}
                            height="clamp(320px, 60vh, 520px)"
                            activeCountry={activeCountry}
                        />
                    </div>
                </section>
            </div>
        </div>
    );
}

export default SwipeCarousel;
