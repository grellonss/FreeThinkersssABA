// Università di riferimento per destinazione: link ufficiali e date indicative dei semestri.
// shortcut: date approssimate dai calendari accademici; ogni anno vanno ricontrollate (o lette da un endpoint).
const UNIVERSITIES = {
    camerino: {
        name: "UNICAM",
        links: [
            { key: "courses", url: "https://www.unicam.it/international-student/courses" },
            { key: "office", url: "https://international.unicam.it" },
        ],
    },
    olten: {
        name: "FHNW School of Business",
        links: [
            { key: "courses", url: "https://www.fhnw.ch/en/business/degree-programmes/international/offers-for-incoming-students" },
            { key: "office", url: "https://www.fhnw.ch/en/about-fhnw/schools/business/international-office" },
        ],
    },
};

// Mese-giorno di inizio e fine dei semestri: l'autunnale finisce l'anno dopo.
const SEMESTERS = {
    IT: { autumn: ["10-01", "02-28"], spring: ["03-01", "07-31"] },
    CH: { autumn: ["09-15", "01-31"], spring: ["02-16", "06-30"] },
};

export const STAY_TYPES = ["autumn", "spring", "year", "custom"];

export function getUniversity(city) {
    return UNIVERSITIES[(city || "").trim().toLowerCase()] || null;
}

const iso = (date) => date.toLocaleDateString("sv-SE"); // YYYY-MM-DD in ora locale

// Prossimo semestre (o anno) che non è già finito alla data `today`.
export function stayDates(country, type, today = new Date()) {
    const { autumn, spring } = SEMESTERS[country] || SEMESTERS.CH;
    const todayStr = iso(today);
    for (const year of [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1]) {
        const range = {
            autumn: [`${year}-${autumn[0]}`, `${year + 1}-${autumn[1]}`],
            spring: [`${year}-${spring[0]}`, `${year}-${spring[1]}`],
            year: [`${year}-${autumn[0]}`, `${year + 1}-${spring[1]}`],
        }[type];
        if (range && range[1] >= todayStr) return { start: range[0], end: range[1] };
    }
    return null;
}

// Converte una data ISO salvata dal backend nella data locale YYYY-MM-DD.
export function toLocalDate(value) {
    if (!value) return "";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? String(value).split("T")[0] : iso(d);
}
