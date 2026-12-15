import { useState, useEffect, Suspense } from "react";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";
import { PasswordRecovery } from "./components/PasswordRecovery";
import { CountrySelection } from "./components/CountrySelection";
import { ProfilePreferences } from "./components/ProfilePreferences";
import { Dashboard } from "./components/Dashboard";
import { SwipeCarousel } from "./components/SwipeCarousel";
import { Chatbot } from "./components/Chatbot";
import { Transport } from "./components/Transport";
import { Arrival } from "./components/Arrival";
import { useTranslation } from "react-i18next";
import { MessageCircle } from "lucide-react";
import { Header } from "./components/Header";
import { countryTheme } from "./theme";
import { AuthView, loadProfile, readProfile, startView, storeProfile } from "./data/profile";

function App() {
    // null = sessione salvata, si sta caricando il profilo: evita di mostrare il login per un attimo
    const [currentView, setCurrentView] = useState(() =>
        localStorage.getItem("jwt") && localStorage.getItem("user_email") ? null : AuthView.LOGIN
    );
    // L'assistente vive in un pannello sempre raggiungibile; resta montato per non perdere la conversazione
    const [chatOpen, setChatOpen] = useState(false);
    const [chatStarted, setChatStarted] = useState(false);
    const openChat = () => {
        setChatStarted(true);
        setChatOpen(true);
    };

    // Ogni cambio di schermata riparte dall'alto (su telefono si restava a metà pagina)
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [currentView]);
    const [user, setUser] = useState(null);
    const [activeCountry, setActiveCountry] = useState(null);
    const [selectedCity, setSelectedCity] = useState(null);
    const [preferences, setPreferences] = useState(null);

    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme) return savedTheme;
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });

    useEffect(() => {
        if (theme === "dark") {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    };

    const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem("lang") || "it");
    const { t, i18n } = useTranslation();

    const handleLanguageChange = (lang) => {
        setCurrentLanguage(lang);
        i18n.changeLanguage(lang).catch(() => {});
        localStorage.setItem("lang", lang);
    };

    // Restore saved language from localStorage
    useEffect(() => {
        const savedLang = localStorage.getItem("lang") || "it";
        if (i18n.language !== savedLang) {
            i18n.changeLanguage(savedLang).catch(() => {});
        }
        if (currentLanguage !== savedLang) {
            setCurrentLanguage(savedLang);
        }
    }, [i18n, currentLanguage]);

    // Apre la schermata giusta per un profilo: home se è completo, altrimenti il primo passo mancante
    const openProfile = (profile) => {
        setActiveCountry(profile.country);
        setSelectedCity(profile.city);
        setPreferences(profile.preferences);
        setCurrentView(startView(profile));
    };
    const goToStart = () => {
        openProfile(readProfile());
        window.scrollTo(0, 0); // se si è già sulla home currentView non cambia
    };

    // Dopo un accesso si passa sempre dalla scelta della destinazione; ricaricando la pagina si riprende da dove si era
    const enter = async (nextUser, resumed = false) => {
        localStorage.setItem("user_email", nextUser.email);
        const profile = await loadProfile(nextUser.email);
        setUser(nextUser);
        openProfile(profile);
        if (!resumed) setCurrentView(AuthView.COUNTRY_SELECT);
    };

    const handleLogin = (email, resumed) => enter({ email, name: email.split("@")[0], emailVerified: true }, resumed);

    const handleRegister = (email, name) => enter({ email, name: name || email.split("@")[0], emailVerified: false });

    // Già collegato: riprende la sessione salvata
    useEffect(() => {
        const savedEmail = localStorage.getItem("user_email");
        if (localStorage.getItem("jwt") && savedEmail) handleLogin(savedEmail, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleLogout = () => {
        setUser(null);
        setChatOpen(false);
        setChatStarted(false);
        localStorage.removeItem("jwt");
        localStorage.removeItem("user_email");
        setCurrentView(AuthView.LOGIN);
    };

    const handleSelectCountry = (countryCode, defaultCity) => {
        setActiveCountry(countryCode);
        setSelectedCity(defaultCity);
        // Con un profilo già completo la nuova destinazione vale solo dopo il salvataggio delle preferenze
        if (!preferences) storeProfile({ country: countryCode, city: defaultCity });
        setCurrentView(AuthView.PROFILE_PREFERENCES);
    };

    const handlePreferencesComplete = ({ country, municipality, profileVector }) => {
        storeProfile({ country, city: municipality, preferences: profileVector });
        goToStart();
    };

    const goTo = (target) => {
        const views = {
            swipecarousel: AuthView.SWIPECAROUSEL,
            transport: AuthView.TRANSPORT,
            arrival: AuthView.ARRIVAL,
            "profile-preferences": AuthView.PROFILE_PREFERENCES,
        };
        if (target === "chatbot") openChat();
        else if (views[target]) setCurrentView(views[target]);
    };
    const backHome = () => setCurrentView(AuthView.DASHBOARD);
    const showAssistant = user && currentView && ![AuthView.LOGIN, AuthView.REGISTER, AuthView.RECOVERY, AuthView.COUNTRY_SELECT].includes(currentView);

    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-semibold text-gray-500">Cultural Guide…</div>}>
            <Header
                activeCountry={user && currentView !== AuthView.COUNTRY_SELECT ? activeCountry : null}
                selectedCity={user && currentView !== AuthView.COUNTRY_SELECT ? selectedCity : null}
                onSwitchCountry={() => setCurrentView(AuthView.COUNTRY_SELECT)}
                user={user}
                onLogout={handleLogout}
                currentLanguage={currentLanguage}
                onLanguageChange={handleLanguageChange}
                theme={theme}
                onToggleTheme={toggleTheme}
                onEditPreferences={() => setCurrentView(AuthView.PROFILE_PREFERENCES)}
                setupDone={Boolean(preferences)}
                navigateToStart={goToStart}
                navigateToLogin={() => setCurrentView(AuthView.LOGIN)}
            />

            <div className="min-h-screen overflow-x-hidden pt-[60px] sm:pt-[68px] pb-24 bg-slate-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">

                {currentView === AuthView.LOGIN && (
                    <LoginForm
                        onLogin={handleLogin}
                        onSwitchToRegister={() => setCurrentView(AuthView.REGISTER)}
                        onSwitchToRecovery={() => setCurrentView(AuthView.RECOVERY)}
                    />
                )}

                {currentView === AuthView.REGISTER && (
                    <RegisterForm
                        onRegister={handleRegister}
                        onSwitchToLogin={() => setCurrentView(AuthView.LOGIN)}
                    />
                )}

                {currentView === AuthView.RECOVERY && (
                    <PasswordRecovery onBackToLogin={() => setCurrentView(AuthView.LOGIN)} />
                )}

                {currentView === AuthView.COUNTRY_SELECT && user && (
                    <CountrySelection onSelectCountry={handleSelectCountry} onBack={preferences ? goToStart : null} />
                )}

                {currentView === AuthView.PROFILE_PREFERENCES && user && (
                    <ProfilePreferences
                        user={user}
                        activeCountry={activeCountry}
                        initialData={preferences}
                        onSwitchCountry={() => setCurrentView(AuthView.COUNTRY_SELECT)}
                        onComplete={handlePreferencesComplete}
                        onBack={preferences ? goToStart : () => setCurrentView(AuthView.COUNTRY_SELECT)}
                    />
                )}

                {currentView === AuthView.DASHBOARD && user && (
                    <Dashboard
                        user={user}
                        preferences={preferences}
                        onSwitchCountry={() => setCurrentView(AuthView.COUNTRY_SELECT)}
                        onNavigate={goTo}
                    />
                )}

                {currentView === AuthView.SWIPECAROUSEL && user && (
                    <SwipeCarousel
                        key={`${activeCountry}-${selectedCity}-${currentLanguage}`}
                        municipality={selectedCity}
                        user={user}
                        preferences={preferences}
                        activeCountry={activeCountry}
                        currentLanguage={currentLanguage}
                        onBack={backHome}
                        onNavigateToPreferences={() => setCurrentView(AuthView.PROFILE_PREFERENCES)}
                    />
                )}

                {currentView === AuthView.ARRIVAL && user && (
                    <Arrival
                        city={selectedCity}
                        activeCountry={activeCountry}
                        onBack={backHome}
                        onOpenTransport={() => setCurrentView(AuthView.TRANSPORT)}
                        onOpenEvents={() => setCurrentView(AuthView.SWIPECAROUSEL)}
                        onOpenChat={openChat}
                    />
                )}

                {currentView === AuthView.TRANSPORT && user && (
                    <Transport
                        city={selectedCity}
                        activeCountry={activeCountry}
                        onBack={backHome}
                        onOpenChat={openChat}
                    />
                )}
            </div>

            {/* ASSISTENTE: icona sempre visibile, il pannello si apre sopra la pagina */}
            {showAssistant && !chatOpen && (
                <button
                    type="button"
                    onClick={openChat}
                    aria-label={t("assistant_open")}
                    title={t("assistant_open")}
                    className={`fixed z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-colors focus:outline-none focus-visible:ring-4 ${countryTheme(activeCountry).solid} ${countryTheme(activeCountry).ring}`}
                    style={{ right: "max(1rem, env(safe-area-inset-right))", bottom: "max(1rem, env(safe-area-inset-bottom))" }}
                >
                    <MessageCircle className="h-6 w-6" />
                </button>
            )}
            {user && chatStarted && (
                <Chatbot
                    user={user}
                    name={preferences?.firstName || user.name}
                    city={selectedCity}
                    activeCountry={activeCountry}
                    open={chatOpen}
                    onClose={() => setChatOpen(false)}
                />
            )}
        </Suspense>
    );
}

export default App;
