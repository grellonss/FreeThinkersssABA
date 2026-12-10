import { getUniversity, stayDates, toLocalDate } from "./university";

test("propone il prossimo semestre non ancora finito", () => {
    const nov2026 = new Date(2026, 10, 15);
    expect(stayDates("IT", "autumn", nov2026)).toEqual({ start: "2026-10-01", end: "2027-02-28" });
    expect(stayDates("IT", "spring", nov2026)).toEqual({ start: "2027-03-01", end: "2027-07-31" });
    expect(stayDates("CH", "year", nov2026)).toEqual({ start: "2026-09-15", end: "2027-06-30" });
    // a gennaio il semestre autunnale svizzero è ancora in corso
    expect(stayDates("CH", "autumn", new Date(2027, 0, 10))).toEqual({ start: "2026-09-15", end: "2027-01-31" });
    expect(stayDates("IT", "custom", nov2026)).toBeNull();
});

test("università note e date salvate", () => {
    expect(getUniversity(" Camerino ").name).toBe("UNICAM");
    expect(getUniversity("Urbino")).toBeNull();
    expect(toLocalDate("2026-10-01")).toBe("2026-10-01");
    expect(toLocalDate("")).toBe("");
});
