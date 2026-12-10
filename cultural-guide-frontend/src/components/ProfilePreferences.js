import React, { useEffect, useState } from "react";
import { ArrowLeft, Check, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { countryTheme } from "../theme";
import { getUniversity, STAY_TYPES, stayDates, toLocalDate } from "../data/university";

const CATEGORY_ITEMS = [
    { id: "artculture", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80" },
    { id: "nature", image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80" },
    { id: "eatanddrink", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80" },
    { id: "typicalproducts", image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600&auto=format&fit=crop&q=80" },
    { id: "routes", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80" },
    { id: "events", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80" },
    { id: "sleep", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80" },
    { id: "shopping", image: "https://images.unsplash.com/photo-1513094735237-8f2714d57c13?w=600&auto=format&fit=crop&q=80" },
    { id: "entertainmentleisure", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80" },
];

// Il tipo di soggiorno si deduce dalle date: se coincidono con un semestre proposto, è quello.
const detectStayType = (country, start, end) =>
    ["autumn", "spring", "year"].find((type) => {
        const range = stayDates(country, type);
        return range && range.start === start && range.end === end;
    }) || "custom";

export function ProfilePreferences({ user, activeCountry = "CH", onSwitchCountry, onComplete, onBack, initialData = null }) {
    const { t } = useTranslation();
    const theme = countryTheme(activeCountry);
    const sameCountry = initialData?.country === activeCountry;

    const [firstName, setFirstName] = useState(initialData?.firstName || "");
    const [lastName, setLastName] = useState(initialData?.lastName || "");

    const defaultCity = activeCountry === "IT" ? "Camerino" : "Olten";
    const [selectedCity, setSelectedCity] = useState((sameCountry && initialData?.municipality) || defaultCity);
    const [citySearch, setCitySearch] = useState("");
    const [cityOptions, setCityOptions] = useState([]);

    const firstSemester = stayDates(activeCountry, "autumn");
    const [startDate, setStartDate] = useState(toLocalDate(initialData?.startTime) || firstSemester.start);
    const [endDate, setEndDate] = useState(toLocalDate(initialData?.endTime) || firstSemester.end);
    const [stayType, setStayType] = useState(() => detectStayType(activeCountry, startDate, endDate));

    const [selectedCategories, setSelectedCategories] = useState(
        initialData?.selectedCategories?.length ? initialData.selectedCategories : ["artculture", "nature", "eatanddrink"]
    );
    const [saving, setSaving] = useState(false);

    const university = getUniversity(selectedCity);

    const chooseStay = (type) => {
        setStayType(type);
        const range = stayDates(activeCountry, type);
        if (range) {
            setStartDate(range.start);
            setEndDate(range.end);
        }
    };

    // Dati già salvati sul server (prevalgono su quelli locali)
    useEffect(() => {
        if (!user) return;
        const userId = user.id || user.email;
        fetch(`/api/eppoiapi/profile-vector/${encodeURIComponent(userId)}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!data) return;
                if (data.firstName) setFirstName(data.firstName);
                if (data.lastName) setLastName(data.lastName);
                if (data.municipality && data.country === activeCountry) setSelectedCity(data.municipality);
                if (data.selectedCategories?.length) setSelectedCategories(data.selectedCategories);
                if (data.startTime && data.endTime) {
                    const start = toLocalDate(data.startTime);
                    const end = toLocalDate(data.endTime);
                    setStartDate(start);
                    setEndDate(end);
                    setStayType(detectStayType(activeCountry, start, end));
                }
            })
            .catch((err) => console.log("Existing profile vector check:", err));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    useEffect(() => {
        const query = citySearch.trim() ? `&search=${encodeURIComponent(citySearch.trim())}` : "";
        fetch(`/api/EppoiApi/municipalities?country=${activeCountry}${query}`)
            .then((res) => (res.ok ? res.json() : []))
            .then(setCityOptions)
            .catch((err) => console.warn("Cities list fetch error:", err));
    }, [activeCountry, citySearch]);

    const toggleCategory = (id) =>
        setSelectedCategories((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));

    const handleSave = async (e) => {
        e.preventDefault();
        if (!firstName.trim()) return toast.error(t("profile_err_name"));
        if (selectedCategories.length === 0) return toast.error(t("profile_err_category"));
        if (!startDate || !endDate || endDate <= startDate) return toast.error(t("profile_err_dates"));

        setSaving(true);
        // Mezzogiorno locale: la conversione in UTC non sposta la data al giorno prima
        const profileVectorData = {
            userId: String(user?.id || user?.email || "guest"),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            country: activeCountry,
            municipality: selectedCity,
            startTime: new Date(`${startDate}T12:00:00`).toISOString(),
            endTime: new Date(`${endDate}T12:00:00`).toISOString(),
            selectedCategories,
        };

        try {
            const response = await fetch("/api/EppoiApi/save-profile-vector", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(profileVectorData),
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            toast.success(t("profile_saved"));
        } catch (err) {
            console.warn("Profile saved locally only:", err);
            toast.info(t("profile_saved_locally"));
        } finally {
            localStorage.setItem("cultural_guide_country", activeCountry);
            localStorage.setItem("cultural_guide_city", selectedCity);
            localStorage.setItem("cultural_guide_preferences", JSON.stringify(profileVectorData));
            setSaving(false);
        }
        onComplete?.({ country: activeCountry, municipality: selectedCity, profileVector: profileVectorData });
    };

    const section = "rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6";
    const sectionTitle = "text-lg font-semibold text-gray-900 dark:text-white";
    const label = "block text-sm font-medium text-gray-700 dark:text-gray-300";
    const input = "mt-1.5 w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400";
    const chip = (active) =>
        `rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
            active ? `${theme.solid} border-transparent` : `border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 ${theme.hoverBorder}`
        }`;

    return (
        <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                {onBack && (
                    <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                        <ArrowLeft className="h-4 w-4" />
                        {t("home_back")}
                    </button>
                )}
                {onSwitchCountry && (
                    <button type="button" onClick={onSwitchCountry} className={`text-sm font-medium underline underline-offset-4 ${theme.text}`}>
                        {theme.flag} {t("home_change_destination")}
                    </button>
                )}
            </div>

            <header>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{t("profile_headline")}</h1>
                <p className="mt-1 text-base text-gray-600 dark:text-gray-300">{t("profile_intro")}</p>
            </header>

            <section className={section}>
                <h2 className={sectionTitle}>{t("profile_personal_title")}</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="pp-first" className={label}>{t("profile_firstname")} *</label>
                        <input id="pp-first" required autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={input} />
                    </div>
                    <div>
                        <label htmlFor="pp-last" className={label}>{t("profile_lastname")}</label>
                        <input id="pp-last" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} className={input} />
                    </div>
                </div>
            </section>

            <section className={section}>
                <h2 className={sectionTitle}>{t("profile_destination")}</h2>
                <div className="relative mt-4">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <label htmlFor="pp-city" className="sr-only">{t("profile_search_city")}</label>
                    <input id="pp-city" type="search" value={citySearch} onChange={(e) => setCitySearch(e.target.value)} placeholder={t("profile_search_city")} className={`${input} !mt-0 pl-11`} />
                </div>
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{citySearch ? t("profile_results") : t("profile_suggested")}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                    {cityOptions.slice(0, 10).map((city) => {
                        const name = city.legalName.replace(/\s*\(.*?\)\s*/g, "").trim();
                        const active = selectedCity.toLowerCase() === name.toLowerCase();
                        return (
                            <button key={city.legalName} type="button" aria-pressed={active} onClick={() => setSelectedCity(name)} className={chip(active)}>
                                {name} <span className="opacity-60">{city.canton || activeCountry}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className={section}>
                <h2 className={sectionTitle}>{t("profile_stay_title")}</h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t("profile_stay_desc")}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={t("profile_stay_title")}>
                    {STAY_TYPES.map((type) => (
                        <button key={type} type="button" aria-pressed={stayType === type} onClick={() => chooseStay(type)} className={chip(stayType === type)}>
                            {t(`stay_${type}`)}
                        </button>
                    ))}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="pp-start" className={label}>{t("profile_start_date")}</label>
                        <input id="pp-start" type="date" required value={startDate} onChange={(e) => { setStartDate(e.target.value); setStayType("custom"); }} className={input} />
                    </div>
                    <div>
                        <label htmlFor="pp-end" className={label}>{t("profile_end_date")}</label>
                        <input id="pp-end" type="date" required min={startDate} value={endDate} onChange={(e) => { setEndDate(e.target.value); setStayType("custom"); }} className={input} />
                    </div>
                </div>
                {stayType !== "custom" && (
                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                        {t("profile_stay_indicative")}{" "}
                        {university && (
                            <a href={university.links[0].url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 underline underline-offset-2 ${theme.text}`}>
                                {university.name} <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        )}
                    </p>
                )}
            </section>

            <section className={section}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className={sectionTitle}>{t("profile_categories_title")}</h2>
                    <button
                        type="button"
                        onClick={() => setSelectedCategories(selectedCategories.length === CATEGORY_ITEMS.length ? [] : CATEGORY_ITEMS.map((c) => c.id))}
                        className={`text-sm font-medium underline underline-offset-4 ${theme.text}`}
                    >
                        {selectedCategories.length === CATEGORY_ITEMS.length ? t("profile_deselect_all") : t("profile_select_all")}
                    </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {CATEGORY_ITEMS.map((item) => {
                        const active = selectedCategories.includes(item.id);
                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => toggleCategory(item.id)}
                                className={`relative overflow-hidden rounded-xl border-2 text-left transition ${active ? `border-current ${theme.text}` : "border-transparent opacity-80 hover:opacity-100"}`}
                            >
                                <img src={item.image} alt="" loading="lazy" className="h-24 w-full object-cover sm:h-28" />
                                <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                                <span className="absolute bottom-2 left-3 right-9 text-sm font-semibold leading-tight text-white">{t(`cat_${item.id}`)}</span>
                                <span className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full ${active ? theme.solid : "bg-white/80 text-transparent"}`}>
                                    <Check className="h-4 w-4" />
                                </span>
                            </button>
                        );
                    })}
                </div>
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                    {t("profile_selected_count", { n: selectedCategories.length, total: CATEGORY_ITEMS.length })}
                </p>
            </section>

            <button
                type="submit"
                disabled={saving}
                className={`w-full rounded-xl px-6 py-4 text-base font-semibold transition-colors disabled:opacity-60 sm:w-auto ${theme.solid}`}
            >
                {saving ? t("profile_saving") : t("profile_save_btn")}
            </button>
        </form>
    );
}

export default ProfilePreferences;
