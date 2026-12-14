import { slidesFor } from "./slidesFor";

test("il numero di card segue la larghezza del contenitore", () => {
    expect([0, 390, 591, 592, 887, 888, 1280, 2560].map(slidesFor)).toEqual([1, 1, 1, 2, 2, 3, 3, 3]);
});
