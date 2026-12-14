import React, { useState } from "react";
import { Mail, Lock, User, UserPlus, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadingSpinner } from "./ui_components/Loading";
import { CulturalGuideLogo } from "./CulturalGuideLogo";

export function RegisterForm({ onRegister, onSwitchToLogin }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [termsAndConditions, setTermsAndConditions] = useState(false);

    const [nameError, setNameError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [confirmPasswordError, setConfirmPasswordError] = useState("");
    const [termsAndConditionsError, setTermsAndConditionsError] = useState("");

    const [isLoading, setIsLoading] = useState(false);

    const { t } = useTranslation();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setNameError("");
        setEmailError("");
        setPasswordError("");
        setConfirmPasswordError("");
        setTermsAndConditionsError("");

        let hasError = false;

        if (!name || name.trim().length < 2) {
            setNameError(t("register_error_validName", "Inserisci un nome valido"));
            hasError = true;
        }

        if (!email) {
            setEmailError(t("register_error_fillInEmailField", "Inserisci l'indirizzo email"));
            hasError = true;
        } else if (!email.includes("@")) {
            setEmailError(t("register_error_validEmail", "Formato email non valido"));
            hasError = true;
        }

        if (!password) {
            setPasswordError(t("register_error_fillInPasswordField", "Inserisci la password"));
            hasError = true;
        } else if (password.length < 6) {
            setPasswordError(t("register_passwordPlaceholder", "La password deve avere almeno 6 caratteri"));
            hasError = true;
        }

        if (!confirmPassword) {
            setConfirmPasswordError(t("register_error_fillInConfirmPasswordField", "Conferma la password"));
            hasError = true;
        } else if (password !== confirmPassword) {
            setConfirmPasswordError(t("register_error_passwordsDoNotMatch", "Le password non coincidono"));
            hasError = true;
        }

        if (!termsAndConditions) {
            setTermsAndConditionsError(t("register_error_agreeTerms", "Accetta i termini e le condizioni"));
            hasError = true;
        }

        if (hasError) return;

        setIsLoading(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, password, name })
            });

            const body = await response.json().catch(() => null);

            if (!response.ok) {
                setEmailError(body?.message || t("login_error_generalError", "Errore durante la registrazione"));
                return;
            }

            if (body?.token) {
                localStorage.setItem("jwt", body.token);
            }

            onRegister(email, name);

        } catch (error) {
            console.error(error);
            setEmailError(t("login_network_error", "Errore di connessione al server"));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex justify-center px-4 py-6 sm:min-h-[calc(100vh-68px-6rem)] sm:items-center sm:px-6 sm:py-10">
            <div className="w-full max-w-md">

                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 sm:p-9 transition-all">

                    {/* Brand header */}
                    <div className="text-center mb-6 flex flex-col items-center">
                        <div className="mb-3">
                            <CulturalGuideLogo size="md" showText={true} showSubtitle={true} />
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white tracking-tight">
                            {t("register_title", "Crea il tuo Account")}
                        </h1>
                        <p className="text-base text-gray-500 dark:text-gray-400 mt-1">
                            {t("register_subtitle", "Unisciti alla community Erasmus & Cultural Guide")}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* NAME */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                {t("register_name", "Nome e Cognome")}
                            </label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        setNameError("");
                                    }}
                                    placeholder={t("register_namePlaceholder", "Mario Rossi")}
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent focus:bg-white transition-all"
                                />
                            </div>
                            {nameError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{nameError}</p>}
                        </div>

                        {/* EMAIL */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                {t("register_email", "Indirizzo Email")}
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setEmailError("");
                                    }}
                                    placeholder={t("register_emailPlaceholder", "nome@esempio.com")}
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent focus:bg-white transition-all"
                                />
                            </div>
                            {emailError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{emailError}</p>}
                        </div>

                        {/* PASSWORD */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                {t("register_password", "Password")}
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setPasswordError("");
                                    }}
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent focus:bg-white transition-all"
                                />
                            </div>
                            {passwordError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{passwordError}</p>}
                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                {t("register_confirmPassword", "Conferma Password")}
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setConfirmPasswordError("");
                                    }}
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent focus:bg-white transition-all"
                                />
                            </div>
                            {confirmPasswordError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{confirmPasswordError}</p>}
                        </div>

                        {/* TERMS */}
                        <div className="pt-1">
                            <label className="flex items-start cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={termsAndConditions}
                                    onChange={(e) => {
                                        setTermsAndConditions(e.target.checked);
                                        setTermsAndConditionsError("");
                                    }}
                                    className="w-4 h-4 accent-navy dark:accent-accent rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 mt-1"
                                />
                                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                                    {t("register_error_agreeTerms", "Accetto i termini di servizio e le informative sulla privacy")}
                                </span>
                            </label>
                            {termsAndConditionsError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{termsAndConditionsError}</p>}
                        </div>

                        {/* SUBMIT BUTTON */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 px-4 rounded-xl font-semibold text-base bg-navy hover:bg-navy-light text-white dark:bg-accent dark:hover:bg-accent-light dark:text-navy transition-colors flex items-center justify-center gap-2 disabled:opacity-50 group"
                            >
                                {isLoading ? (
                                    <LoadingSpinner size="sm" className="mx-auto" />
                                ) : (
                                    <>
                                        <UserPlus className="w-4 h-4" />
                                        <span>{t("register_submit", "Registrati ed Esplora")}</span>
                                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* LOGIN REDIRECT */}
                    <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {t("register_alreadyHaveAccount", "Hai già un account?")}{" "}
                            <button
                                type="button"
                                onClick={onSwitchToLogin}
                                className="font-semibold text-navy dark:text-accent underline underline-offset-4 hover:no-underline transition-colors ml-1"
                            >
                                {t("register_loginNow", "Accedi qui")}
                            </button>
                        </p>
                    </div>

                </div>

            </div>
        </div>
    );
}

export default RegisterForm;
