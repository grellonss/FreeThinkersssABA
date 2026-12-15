export const API_BASE_URL = "/api/eppoiapi";

export const cleanMunicipalityName = (municipality) => {
    if (!municipality) return "Olten";
    return municipality
        .replace(/^Com[m]?une\s+(di|de)\s+/i, "")
        .replace(/^Gemeinde\s+/i, "")
        .replace(/\s*\([A-Z]{2}\)$/, "")
        .trim() || municipality;
};

export const fetchCategoryCards = async (endpoint, municipality, language = "it") => {
    if (!municipality) {
        return [];
    }

    const cleanCity = cleanMunicipalityName(municipality);
    const country = localStorage.getItem("cultural_guide_country") || "";

    try {
        const countryParam = country ? `&country=${encodeURIComponent(country)}` : "";
        const url = `${API_BASE_URL}/${endpoint}?municipality=${encodeURIComponent(cleanCity)}&language=${encodeURIComponent(language)}${countryParam}`;
        const response = await fetch(url, {
            method: "GET",
            headers: {
                "accept": "application/json",
                "Content-Type": "application/json"
            }
        });

        // Errore HTTP o HTML al posto dei dati (dev server senza inoltro /api, o backend spento): lo segnaliamo invece di dire "nessun risultato"
        if (!response.ok || !(response.headers.get("content-type") || "").includes("json")) {
            throw new Error(`HTTP ${response.status}: no data for ${endpoint}`);
        }

        const data = await response.json();
        const items = Array.isArray(data) ? data : (data?.items || []);

        // Solo quello che dice il server: ciò che manca resta vuoto, niente testi o foto di riempimento
        return items.map((item) => ({
            id: item.entityId,
            category: endpoint,
            type: item.badgeText || endpoint.replace(/-/g, ""),
            title: item.entityName,
            description: item.description,
            notice: item.notice,
            images: item.images?.length ? item.images : item.imagePath ? [{ url: item.imagePath }] : [],
            genericImage: item.genericImage,
            location: item.address,
            openingHours: item.openingHours,
            phone: item.phone,
            email: item.email,
            website: item.website,
            sourceName: item.sourceName,
            sourceUrl: item.sourceUrl,
            checkedOn: item.checkedOn,
            latitude: item.latitude,
            longitude: item.longitude,
        }));
    } catch (err) {
        console.warn(`Error fetching ${endpoint} for ${cleanCity}:`, err);
        throw err;
    }
};
