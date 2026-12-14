// Quante card stanno nel contenitore senza scendere sotto i 280px (+16 di spazio); al massimo 3, così quella centrale resta in evidenza.
export const slidesFor = (containerWidth) => Math.max(1, Math.min(3, Math.floor(containerWidth / 296)));
