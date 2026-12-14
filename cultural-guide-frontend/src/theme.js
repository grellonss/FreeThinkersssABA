// Un'unica palette per tutta l'app; per destinazione cambiano solo nome e foto.
const PALETTE = {
    text: "text-navy dark:text-accent",
    solid: "bg-navy hover:bg-navy-light text-white dark:bg-accent dark:hover:bg-accent-light dark:text-navy",
    soft: "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100",
    border: "border-gray-200 dark:border-gray-700",
    current: "border-2 border-navy dark:border-blue-400",
    notice: "bg-navy text-white dark:border dark:border-blue-400",
    hoverBorder: "hover:border-navy dark:hover:border-accent",
    ring: "focus-visible:ring-navy dark:focus-visible:ring-accent",
};

const PLACES = {
    CH: {
        label: "FHNW · Olten",
        image: "https://commons.wikimedia.org/wiki/Special:FilePath/Alte%20Br%C3%BCcke%20in%20Olten-20140514.jpg?width=1200",
    },
    IT: {
        label: "UNICAM · Camerino",
        image: "https://commons.wikimedia.org/wiki/Special:FilePath/Camerino_veduta_04.jpg?width=1200",
    },
};

export const countryTheme = (country) => ({ ...PALETTE, ...(PLACES[country] || PLACES.CH) });
