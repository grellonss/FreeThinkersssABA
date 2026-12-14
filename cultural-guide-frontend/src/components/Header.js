import React, { useState, useEffect, useRef } from "react";
import { LanguageSelector, languages } from "./LanguageSelector";
import { useTranslation } from "react-i18next";
import { CulturalGuideLogo } from "./CulturalGuideLogo";
import { Check, LogOut, MapPin, Menu, Moon, Settings2, Sun } from "lucide-react";

export function Header({
    navigateToStart,
    navigateToLogin,
    activeCountry,
    selectedCity,
    onSwitchCountry,
    onEditPreferences,
    setupDone,
    user,
    onLogout,
    currentLanguage: propCurrentLang,
    onLanguageChange: propOnLanguageChange,
    theme = "light",
    onToggleTheme,
}) {
    const { t, i18n } = useTranslation();
    const [localLang, setLocalLang] = useState(() => propCurrentLang || localStorage.getItem("lang") || i18n.language || "it");

    useEffect(() => {
        if (propCurrentLang && propCurrentLang !== localLang) {
            setLocalLang(propCurrentLang);
        }
    }, [propCurrentLang, localLang]);

    const activeLang = propCurrentLang || localLang;

    const handleLanguageChange = (lang) => {
        setLocalLang(lang);
        i18n.changeLanguage(lang);
        localStorage.setItem("lang", lang);
        if (propOnLanguageChange) {
            propOnLanguageChange(lang);
        }
    };

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const menuButtonRef = useRef(null);

    useEffect(() => {
        if (!menuOpen) return undefined;
        const onKey = (e) => {
            if (e.key !== "Escape") return;
            setMenuOpen(false);
            menuButtonRef.current?.focus();
        };
        const onOutside = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onOutside);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onOutside);
        };
    }, [menuOpen]);

    const fromMenu = (action) => () => {
        setMenuOpen(false);
        action();
    };
    const menuItem = "flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus-visible:bg-gray-100 dark:focus-visible:bg-gray-700";

    const hasValidJWT = () => {
        const token = localStorage.getItem("jwt");
        if (!token) return false;

        try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            const expires = payload.exp * 1000;
            return Date.now() < expires;
        } catch {
            return false;
        }
    };

    const onLogoClick = () => {
        if (hasValidJWT() || user) {
            navigateToStart();
        } else {
            navigateToLogin();
        }
    };

    return (
        <header className="fixed top-0 left-0 w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-sm border-b border-gray-100 dark:border-gray-800 z-50 transition-colors duration-200">
            <div className="max-w-7xl mx-auto flex h-[60px] sm:h-[68px] items-center justify-between gap-2 px-3 sm:px-4">

                <CulturalGuideLogo size="sm" showText showSubtitle onClick={onLogoClick} />

                {/* Destinazione attiva: su desktop al centro, su mobile si cambia dalla home */}
                {activeCountry && (
                    <button
                        type="button"
                        onClick={onSwitchCountry}
                        className={`hidden lg:inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                            activeCountry === "IT"
                                ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                                : "bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800/80 hover:bg-red-100 dark:hover:bg-red-900/40"
                        }`}
                        title={t('home_change_destination')}
                    >
                        <span className="text-sm">{activeCountry === "IT" ? "🇮🇹" : "🇨🇭"}</span>
                        <span>{selectedCity || (activeCountry === "IT" ? t('country_italy') : t('country_switzerland'))}</span>
                        <span className="underline opacity-75">{t('header_change')}</span>
                    </button>
                )}

                <div className="flex items-center gap-1.5 sm:gap-2.5">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        title={theme === "dark" ? t('theme_light') : t('theme_dark')}
                        aria-label={theme === "dark" ? t('theme_light') : t('theme_dark')}
                    >
                        {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
                    </button>

                    {!user ? (
                        <LanguageSelector currentLanguage={activeLang} onLanguageChange={handleLanguageChange} />
                    ) : (
                        <div className="relative" ref={menuRef}>
                            <button
                                ref={menuButtonRef}
                                type="button"
                                onClick={() => setMenuOpen((open) => !open)}
                                aria-expanded={menuOpen}
                                aria-controls="main-menu"
                                aria-label={t('menu_label')}
                                title={t('menu_label')}
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            {menuOpen && (
                                <nav id="main-menu" aria-label={t('menu_label')} className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 py-1 shadow-lg">
                                    {setupDone && (
                                        <>
                                            <button type="button" onClick={fromMenu(onSwitchCountry)} className={menuItem}>
                                                <MapPin className="h-4 w-4" />{t('home_change_destination')}
                                            </button>
                                            <button type="button" onClick={fromMenu(onEditPreferences)} className={menuItem}>
                                                <Settings2 className="h-4 w-4" />{t('menu_edit_preferences')}
                                            </button>
                                        </>
                                    )}
                                    <div role="group" aria-label={t('carousel_language')} className="border-y border-gray-200 dark:border-gray-700 py-1">
                                        <p className="px-4 pt-2 text-xs text-gray-500 dark:text-gray-400">{t('carousel_language')}</p>
                                        {languages.map(({ code, label }) => (
                                            <button key={code} type="button" lang={code} aria-pressed={activeLang.startsWith(code)} onClick={fromMenu(() => handleLanguageChange(code))} className={`${menuItem} justify-between`}>
                                                {label}
                                                {activeLang.startsWith(code) && <Check className="h-4 w-4" />}
                                            </button>
                                        ))}
                                    </div>
                                    <button type="button" onClick={fromMenu(onLogout)} className={menuItem}>
                                        <LogOut className="h-4 w-4" />{t('menu_logout')}
                                    </button>
                                </nav>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
