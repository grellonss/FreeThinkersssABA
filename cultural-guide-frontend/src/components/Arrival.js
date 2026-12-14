import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock, ExternalLink, Info, Lock, MessageSquare, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countryTheme } from "../theme";
import { getArrivalGuide, loadDone, saveDone, toggleStep } from "../data/arrival";
import { cleanMunicipalityName } from "../services/apiUtils";

const PHASES = ["before", "first", "later"];

export function Arrival({ city, activeCountry, onBack, onOpenTransport, onOpenEvents, onOpenChat }) {
    const { t, i18n } = useTranslation();
    const theme = countryTheme(activeCountry);
    const cityName = cleanMunicipalityName(city);
    const guide = getArrivalGuide(cityName, i18n.language);
    const [done, setDone] = useState(() => loadDone(cityName));

    // Passo di cui si sta per togliere la spunta, se altri passi fatti ne dipendono
    const [confirming, setConfirming] = useState(null);

    const alsoUnticked = (id) => {
        const next = toggleStep(guide.steps, done, id);
        return done.filter((d) => d !== id && !next.includes(d));
    };
    const apply = (id) => {
        const next = toggleStep(guide.steps, done, id);
        setDone(next);
        saveDone(cityName, next);
        setConfirming(null);
    };
    const toggle = (id) => (done.includes(id) && alsoUnticked(id).length > 0 ? setConfirming(id) : apply(id));
    const startHere = guide?.steps.find((s) => !done.includes(s.id) && s.needs.every((n) => done.includes(n)))?.id;

    const titleOf = (id) => guide.steps.find((s) => s.id === id)?.title || id;
    const verified = guide
        ? new Date(`${guide.verified}-01`).toLocaleDateString(i18n.language, { month: "long", year: "numeric" })
        : "";

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 text-base text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
                <ArrowLeft className="w-4 h-4" />
                {t("home_back")}
            </button>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
                {t("arrival_title", { city: cityName })}
            </h1>

            {!guide ? (
                <p className="mt-4 max-w-[60ch] text-base text-gray-600 dark:text-gray-300">{t("arrival_none", { city: cityName })}</p>
            ) : (
                <>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {t("transport_verified", { date: verified })}
                        {!guide.validated && <> · {t("arrival_not_validated")}</>}
                    </p>
                    <p className={`mt-4 flex items-start gap-3 rounded-xl p-5 text-lg font-semibold ${theme.notice}`}>
                        <Info className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                        {t("arrival_intro")}
                    </p>
                    <p className="mt-4 text-base font-semibold text-gray-900 dark:text-white" aria-live="polite">
                        {t("arrival_progress", { done: done.length, total: guide.steps.length })}
                    </p>

                    {guide.draft && (
                        <p className="mt-4 flex gap-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-base text-amber-900 dark:text-amber-200">
                            <TriangleAlert className="w-5 h-5 flex-shrink-0" />
                            {t("arrival_draft")}
                        </p>
                    )}

                    {PHASES.map((phase) => {
                        const steps = guide.steps.filter((s) => s.phase === phase);
                        if (!steps.length) return null;
                        const isSetUp = phase === "first" && steps.every((s) => done.includes(s.id));
                        return (
                            <section key={phase} className="mt-8">
                                <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    {t(`arrival_phase_${phase}`)}
                                </h2>
                                <ol className="mt-3 space-y-3">
                                    {steps.map((step) => {
                                        const isDone = done.includes(step.id);
                                        const missing = step.needs.filter((n) => !done.includes(n));
                                        const isLocked = missing.length > 0;
                                        const isNext = step.id === startHere;
                                        return (
                                            <li
                                                key={step.id}
                                                className={`rounded-xl border p-5 ${
                                                    isNext ? theme.current : "border-gray-200 dark:border-gray-800"
                                                } ${isLocked ? "bg-gray-50 dark:bg-gray-950" : "bg-white dark:bg-gray-900"}`}
                                            >
                                                {isNext && (
                                                    <p className={`mb-3 inline-block rounded-xl px-3 py-1 text-base font-semibold ${theme.solid}`}>{t("arrival_start_here")}</p>
                                                )}
                                                <label className={`flex items-start gap-4 ${isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}>
                                                    <input
                                                        type="checkbox"
                                                        checked={isDone}
                                                        disabled={isLocked}
                                                        onChange={() => toggle(step.id)}
                                                        className="peer sr-only"
                                                    />
                                                    <span
                                                        aria-hidden="true"
                                                        className={`mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-2 transition peer-focus-visible:ring-2 ${theme.ring} ${
                                                            isDone ? `${theme.solid} border-transparent` : "border-gray-300 dark:border-gray-600"
                                                        }`}
                                                    >
                                                        {isDone && <Check className="h-4 w-4" />}
                                                        {isLocked && <Lock className="h-4 w-4 text-gray-500 dark:text-gray-400" />}
                                                    </span>
                                                    <span className="flex-1">
                                                        <span className={`block text-xl font-semibold ${isLocked || isDone ? "text-gray-500 dark:text-gray-400" : "text-gray-900 dark:text-white"} ${isDone ? "line-through" : ""}`}>
                                                            {guide.steps.indexOf(step) + 1}. {step.title}
                                                        </span>
                                                        {step.time && (
                                                            <span className="mt-1 inline-flex items-center gap-2 rounded-xl bg-gray-100 dark:bg-gray-800 px-2 py-1 text-base text-gray-700 dark:text-gray-200">
                                                                <Clock className="h-4 w-4" aria-hidden="true" />
                                                                <span className="sr-only">{t("arrival_time")}:</span>
                                                                {step.time}
                                                            </span>
                                                        )}
                                                        {isLocked && (
                                                            <span className="mt-2 flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-base font-semibold text-amber-900 dark:text-amber-200">
                                                                <TriangleAlert className="h-4 w-4 flex-shrink-0" />
                                                                {t("arrival_needs", { steps: missing.map(titleOf).join(", ") })}
                                                            </span>
                                                        )}
                                                    </span>
                                                </label>

                                                {confirming === step.id && (
                                                    <div role="alert" className="ml-11 mt-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-base text-amber-900 dark:text-amber-200">
                                                        <p>{t("arrival_untick_warning", { steps: alsoUnticked(step.id).map(titleOf).join(", ") })}</p>
                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            <button type="button" onClick={() => apply(step.id)} className={`rounded-xl px-4 py-2 font-semibold ${theme.solid}`}>
                                                                {t("arrival_untick_confirm")}
                                                            </button>
                                                            <button type="button" onClick={() => setConfirming(null)} className="rounded-xl border border-current px-4 py-2 font-semibold">
                                                                {t("arrival_untick_cancel")}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {!isDone && (
                                                    <div className="mt-3 pl-11">
                                                        <p className={`text-base ${isLocked ? "text-gray-500 dark:text-gray-400" : "text-gray-600 dark:text-gray-300"}`}>{step.text}</p>

                                                        {step.bring && (
                                                            <p className="mt-3 text-base text-gray-700 dark:text-gray-300">
                                                                <strong>{t("arrival_bring")}:</strong> {step.bring.join(" · ")}
                                                            </p>
                                                        )}

                                                        {(step.links.length > 0 || step.action) && (
                                                            <div className="mt-4 flex flex-wrap gap-2">
                                                                {step.action === "transport" && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={onOpenTransport}
                                                                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-base font-semibold transition-colors ${theme.solid}`}
                                                                    >
                                                                        {t("home_transport_btn")}
                                                                        <ArrowRight className="w-4 h-4" />
                                                                    </button>
                                                                )}
                                                                {step.links.map((link) => (
                                                                    <a
                                                                        key={link.url}
                                                                        href={link.url}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className={`inline-flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-base text-gray-800 dark:text-gray-200 transition-colors ${theme.hoverBorder}`}
                                                                    >
                                                                        {link.label}
                                                                        <ExternalLink className="w-4 h-4" />
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ol>
                                {isSetUp && (
                                    <div role="status" className={`mt-6 rounded-xl border p-5 ${theme.soft} ${theme.border}`}>
                                        <p className="text-xl font-semibold">{t("arrival_next_title")}</p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {[
                                                ["arrival_next_announcements", onBack],
                                                ["arrival_next_transport", onOpenTransport],
                                                ["arrival_next_events", onOpenEvents],
                                            ].map(([label, open]) => (
                                                <button key={label} type="button" onClick={open} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-base font-semibold transition-colors ${theme.solid}`}>
                                                    {t(label)}
                                                    <ArrowRight className="h-4 w-4" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        );
                    })}

                    <section className={`mt-8 rounded-xl border p-5 ${theme.soft} ${theme.border}`}>
                        <h2 className="text-sm font-semibold uppercase tracking-wide">{t("arrival_tips")}</h2>
                        <ul className="mt-3 space-y-2">
                            {guide.tips.map((tip) => (
                                <li key={tip} className="flex gap-2 text-base">
                                    <Info className="w-5 h-5 flex-shrink-0 mt-1" />
                                    <span>{tip}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{t("arrival_saved_here")}</p>
                </>
            )}

            <button
                type="button"
                onClick={onOpenChat}
                className={`mt-8 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors ${theme.solid}`}
            >
                <MessageSquare className="w-4 h-4" />
                {t("transport_ask")}
            </button>
        </div>
    );
}
