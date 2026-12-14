const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Orari in sintassi OpenStreetMap ("Tu-Su 10:00-13:00; Mo off") → una riga leggibile per regola, nella lingua dell'app.
export const formatOpeningHours = (hours, lang, t) => {
    if (!hours) return [];
    const day = new Intl.DateTimeFormat(lang, { weekday: "short", timeZone: "UTC" });
    const month = new Intl.DateTimeFormat(lang, { month: "short", timeZone: "UTC" });
    return hours
        .replace(/(\d\d:\d\d)\s*,\s*(?=[A-Z])/g, "$1;") // "Mo 08:00-12:00, Sa 09:00-12:00": due regole, non due fasce
        .split(";")
        .map((rule) => rule.trim())
        .filter(Boolean)
        .map((rule) => (/^\d/.test(rule) ? `Mo-Su ${rule}` : rule)
            .replace(/\bMo-Su\b/g, t("hours_every_day"))
            .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (d) => day.format(new Date(Date.UTC(2024, 0, 1 + DAYS.indexOf(d))))) // 1 gennaio 2024 = lunedì
            .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => month.format(new Date(Date.UTC(2024, MONTHS.indexOf(m), 1))))
            .replace(/\bPH\b/g, t("hours_holidays"))
            .replace(/\boff\b/g, t("hours_closed"))
            .replace(/-/g, "–")
            .replace(/,\s*/g, ", "));
};
