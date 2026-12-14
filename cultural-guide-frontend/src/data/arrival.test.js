import { getArrivalGuide, loadDone, saveDone, toggleStep } from "./arrival";

test("ogni passo ha testo in it, en, de e prerequisiti esistenti che vengono prima", () => {
    for (const city of ["Camerino", "Olten"]) {
        for (const lang of ["it", "en", "de"]) {
            const { steps } = getArrivalGuide(city, lang);
            steps.forEach((step, i) => {
                expect(step.title).toBeTruthy();
                expect(step.text).toBeTruthy();
                for (const need of step.needs) {
                    const at = steps.findIndex((s) => s.id === need);
                    expect(at).toBeGreaterThanOrEqual(0);
                    expect(at).toBeLessThan(i);
                }
            });
        }
    }
});

test("città non coperta e salvataggio dei passi fatti", () => {
    expect(getArrivalGuide("Urbino", "it")).toBeNull();
    saveDone("Camerino", ["codice"]);
    expect(loadDone(" camerino ")).toEqual(["codice"]);
    expect(loadDone("Olten")).toEqual([]);
});

test("spuntare e togliere la spunta mantiene l'ordine dei passi", () => {
    const { steps } = getArrivalGuide("Camerino", "it");
    const toggle = (done, id) => toggleStep(steps, done, id);

    expect(toggle([], "bus")).toEqual([]); // bloccato: mancano codice e iscrizione
    expect(toggle(["codice"], "enrol")).toEqual(["codice", "enrol"]);

    const all = ["codice", "housing", "enrol", "bus", "canteen"];
    expect(toggle(all, "codice")).toEqual(["housing"]); // a catena: iscrizione, bus e mensa
    expect(toggle(all, "enrol")).toEqual(["codice", "housing"]);
    expect(toggle(["housing"], "codice")).toEqual(["codice", "housing"]); // sblocca, non rispunta
});

test("i dati salvati senza prerequisiti vengono scartati", () => {
    saveDone("Camerino", ["bus", "housing", "enrol"]);
    expect(loadDone("Camerino")).toEqual(["housing"]);
    expect(loadDone("Urbino")).toEqual([]);
});

test("ogni passo ha un tempo in tutte le lingue, oppure in nessuna", () => {
    for (const city of ["Camerino", "Olten"]) {
        const times = ["it", "en", "de"].map((lang) => getArrivalGuide(city, lang).steps.map((s) => s.time));
        times.flat().forEach((time) => expect(typeof time).toBe("string"));
        times[0].forEach((time, i) => {
            expect(Boolean(times[1][i])).toBe(Boolean(time));
            expect(Boolean(times[2][i])).toBe(Boolean(time));
        });
    }
});
