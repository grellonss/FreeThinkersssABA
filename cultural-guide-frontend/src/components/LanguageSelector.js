import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

export const languages = [
    { code: "it", label: "Italiano" },
    { code: "de", label: "Deutsch" },
    { code: "en", label: "English" },
];

export function LanguageSelector({ currentLanguage, onLanguageChange }) {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const normalizedLang = (currentLanguage || "").toLowerCase();
    const currentLang =
        languages.find((l) => l.code === normalizedLang || normalizedLang.startsWith(l.code)) ||
        languages[0];

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (code) => {
        if (onLanguageChange) {
            onLanguageChange(code);
        }
        localStorage.setItem("lang", code);
        setIsOpen(false);
    };

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                className="flex h-10 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm text-white transition-colors hover:bg-white/10"
            >
                <span>{currentLang.label}</span>
                <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                    }`}
                />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 py-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg min-w-[170px] z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700 mb-1">
                        {t('select_language', 'Seleziona Lingua')}
                    </div>
                    {languages.map((language) => {
                        const isSelected =
                            currentLang.code === language.code ||
                            normalizedLang.startsWith(language.code);
                        return (
                            <button
                                key={language.code}
                                type="button"
                                onClick={() => handleSelect(language.code)}
                                className={`w-full px-3 py-2 flex items-center justify-between text-left text-sm transition-colors ${
                                    isSelected
                                        ? "bg-gray-100 dark:bg-gray-700/80 text-gray-900 dark:text-white font-semibold"
                                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span>{language.label}</span>
                                </div>
                                {isSelected && (
                                    <Check className="w-4 h-4 text-gray-900 dark:text-white" />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
