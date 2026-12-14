import { formatOpeningHours } from "./openingHours";

const t = (key) => ({ hours_every_day: "every day", hours_closed: "closed", hours_holidays: "public holidays" }[key]);

test("orari OpenStreetMap leggibili nella lingua dell'app", () => {
    expect(formatOpeningHours("Tu-Su 10:00-13:00,15:00-18:00; Mo off", "en", t)).toEqual(["Tue–Sun 10:00–13:00, 15:00–18:00", "Mon closed"]);
    expect(formatOpeningHours("Mo-Fr 08:30-18:30, Sa 08:30-17:00", "en", t)).toEqual(["Mon–Fri 08:30–18:30", "Sat 08:30–17:00"]);
    expect(formatOpeningHours("06:00-20:00", "en", t)).toEqual(["every day 06:00–20:00"]);
    expect(formatOpeningHours("Jul-Feb 18:00-01:00", "it", t)).toEqual(["lug–feb 18:00–01:00"]);
    expect(formatOpeningHours(null, "en", t)).toEqual([]);
});
