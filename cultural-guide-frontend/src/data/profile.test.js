import { AuthView, loadProfile, readProfile, startView, storeProfile } from "./profile";

const anna = { userId: "anna@x.it", country: "IT", municipality: "Camerino", selectedCategories: ["nature"] };
const respond = (ok, body) => {
    global.fetch = jest.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) }));
};

beforeEach(() => localStorage.clear());

test("la prima schermata dipende da cosa è già configurato", () => {
    expect(startView({ country: "IT", preferences: anna })).toBe(AuthView.DASHBOARD);
    expect(startView({ country: "IT", preferences: null })).toBe(AuthView.PROFILE_PREFERENCES);
    expect(startView({ country: null, preferences: null })).toBe(AuthView.COUNTRY_SELECT);
});

test("il profilo arriva dal backend e non passa a un altro utente", async () => {
    respond(true, anna);
    expect(await loadProfile("anna@x.it")).toEqual({ country: "IT", city: "Camerino", preferences: anna });

    respond(false, {});
    expect(await loadProfile("nuovo@x.it")).toEqual({ country: null, city: null, preferences: null });
});

test("senza server resta la copia locale dello stesso utente", async () => {
    respond(false, {});
    await loadProfile("anna@x.it");
    storeProfile({ country: "IT", city: "Camerino", preferences: anna });

    global.fetch = jest.fn(() => Promise.reject(new Error("offline")));
    jest.spyOn(console, "warn").mockImplementation(() => {});
    expect(await loadProfile("anna@x.it")).toEqual(readProfile());
    expect(readProfile().preferences).toEqual(anna);
});
