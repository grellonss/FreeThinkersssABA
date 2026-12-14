// Profilo dell'utente collegato. La fonte è il backend; localStorage è solo la copia dell'ultimo utente entrato.
export const AuthView = {
    LOGIN: "login",
    REGISTER: "register",
    RECOVERY: "recovery",
    COUNTRY_SELECT: "country_select",
    PROFILE_PREFERENCES: "profile_preferences",
    DASHBOARD: "dashboard",
    SWIPECAROUSEL: "swipecarousel",
    TRANSPORT: "transport",
    ARRIVAL: "arrival",
};

const COUNTRY = "cultural_guide_country";
const CITY = "cultural_guide_city";
const PREFERENCES = "cultural_guide_preferences";
const OWNER = "cultural_guide_owner";

// Prima schermata dopo l'accesso, in base a quanto è già stato configurato.
export const startView = ({ country, preferences }) => {
    if (country && preferences) return AuthView.DASHBOARD;
    return country ? AuthView.PROFILE_PREFERENCES : AuthView.COUNTRY_SELECT;
};

export function readProfile() {
    let preferences = null;
    try {
        preferences = JSON.parse(localStorage.getItem(PREFERENCES));
    } catch {
        // dati locali illeggibili: si riparte dalla configurazione
    }
    return { country: localStorage.getItem(COUNTRY), city: localStorage.getItem(CITY), preferences };
}

export function storeProfile({ country, city, preferences }) {
    localStorage.setItem(COUNTRY, country);
    localStorage.setItem(CITY, city);
    if (preferences) localStorage.setItem(PREFERENCES, JSON.stringify(preferences));
}

export async function loadProfile(email) {
    if (localStorage.getItem(OWNER) !== email) {
        [COUNTRY, CITY, PREFERENCES].forEach((key) => localStorage.removeItem(key));
        localStorage.setItem(OWNER, email);
    }
    try {
        const res = await fetch(`/api/eppoiapi/profile-vector/${encodeURIComponent(email)}`);
        if (res.ok) {
            const preferences = await res.json();
            storeProfile({ country: preferences.country, city: preferences.municipality, preferences });
        }
    } catch (err) {
        console.warn("Profile not loaded from the server, using the local copy:", err);
    }
    return readProfile();
}
