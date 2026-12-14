// services/EatAndDrinksService.js
import { fetchCategoryCards } from "./apiUtils";

export const fetchEatAndDrinks = async (municipality, language = "it") => {
    return fetchCategoryCards("eat-and-drinks", municipality, language);
};
