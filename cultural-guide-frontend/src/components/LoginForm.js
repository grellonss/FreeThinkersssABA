import React, { useState } from "react";
import { Mail, Lock, LogIn, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CulturalGuideLogo } from "./CulturalGuideLogo";

export function LoginForm({ onLogin, onSwitchToRegister, onSwitchToRecovery }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [stayLoggedIn, setStayLoggedIn] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const { t } = useTranslation();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setEmailError("");
        setPasswordError("");

        if (!email) setEmailError(t("login_fillInEmailField", "Inserisci l'indirizzo email"));
        if (!password) setPasswordError(t("login_fillInPasswordField", "Inserisci la password"));
        if (!email || !password) return;

        if (!email.includes("@")) {
            setEmailError(t("login_error_invalidEmail", "Formato email non valido"));
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, password })
            });

            const body = await response.json().catch(() => null);

            if (!response.ok) {
                if (response.status === 401) {
                    setPasswordError(t("login_error_invalidCredentials", "Credenziali non valide"));
                } else {
                    setEmailError(t("login_error_generalError", "Errore durante l'accesso"));
                }
                return;
            }

            if (body?.token) {
                localStorage.setItem("jwt", body.token);
            }
            if (stayLoggedIn) {
                localStorage.setItem("user_email", body?.email || email);
            }

            onLogin(body?.email || email);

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

                {/* Card */}
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 sm:p-9 transition-all">

                    {/* Brand & Partner Badge */}
                    <div className="text-center mb-6 flex flex-col items-center">
                        <div className="mb-3">
                            <CulturalGuideLogo size="md" showText={true} showSubtitle={true} />
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white tracking-tight">
                            {t("login_title", "Bentornato")}
                        </h1>
                        <p className="text-base text-gray-500 dark:text-gray-400 mt-1">
                            {t("login_subtitle", "Accedi al tuo account per continuare")}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* EMAIL FIELD */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                {t("login_email", "Indirizzo Email")}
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
                                    placeholder={t("login_emailPlaceholder", "nome@esempio.com")}
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent focus:bg-white transition-all"
                                />
                            </div>
                            {emailError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{emailError}</p>}
                        </div>

                        {/* PASSWORD FIELD */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    {t("login_password", "Password")}
                                </label>
                                <button
                                    type="button"
                                    onClick={onSwitchToRecovery}
                                    className="text-sm font-semibold text-navy dark:text-accent underline underline-offset-4 hover:no-underline transition-colors"
                                >
                                    {t("login_forgotPassword", "Password dimenticata?")}
                                </button>
                            </div>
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
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent focus:bg-white transition-all"
                                />
                            </div>
                            {passwordError && <p className="text-red-700 dark:text-red-400 text-sm font-semibold mt-1">{passwordError}</p>}
                        </div>

                        {/* REMEMBER ME */}
                        <div className="flex items-center pt-1">
                            <label className="flex items-center cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={stayLoggedIn}
                                    onChange={(e) => setStayLoggedIn(e.target.checked)}
                                    className="w-4 h-4 accent-navy dark:accent-accent rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                                />
                                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                                    {t("login_stayLoggedIn", "Resta collegato")}
                                </span>
                            </label>
                        </div>

                        {/* SUBMIT BUTTON */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 px-4 rounded-xl font-semibold text-base bg-navy hover:bg-navy-light text-white dark:bg-accent dark:hover:bg-accent-light dark:text-navy transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
                            >
                                {isLoading ? (
                                    <span className="flex items-center gap-2">
                                        <span>{t('loadingSpinner_loading')}</span>
                                    </span>
                                ) : (
                                    <>
                                        <LogIn className="w-4 h-4" />
                                        <span>{t("login_submit", "Accedi alla Guida")}</span>
                                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* REGISTER REDIRECT */}
                    <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 text-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {t("login_noAccount", "Non hai ancora un account?")}{" "}
                            <button
                                type="button"
                                onClick={onSwitchToRegister}
                                className="font-semibold text-navy dark:text-accent underline underline-offset-4 hover:no-underline transition-colors ml-1"
                            >
                                {t("login_registerNow", "Registrati ora")}
                            </button>
                        </p>
                    </div>

                </div>

            </div>
        </div>
    );
}

export default LoginForm;
