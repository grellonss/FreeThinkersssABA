using System.Text.Json;
using System.Text.RegularExpressions;
using CulturalGuideBACKEND.DTO.SwaggerEppoiDTO;

namespace CulturalGuideBACKEND.Services.SwaggerEppoiService
{
    // Luoghi verificati a mano (Data/places.json): ogni voce ha la sua fonte, ogni foto autore e licenza.
    public static class LocalPlaces
    {
        public record Place(
            string Id, string City, string Category,
            Dictionary<string, string> Name, Dictionary<string, string> Badge, Dictionary<string, string> Description,
            string SourceName, string SourceUrl,
            Dictionary<string, string>? Notice = null, string? Address = null,
            double? Latitude = null, double? Longitude = null, List<CardImage>? Images = null,
            string? OpeningHours = null, string? Phone = null, string? Email = null, string? Website = null);

        // GenericImages: foto di esempio per tipo di luogo (chiave = badge inglese, id del luogo se serve una foto più precisa, categoria per le altre città)
        public record PlacesFile(string CheckedOn, Dictionary<string, List<CardImage>> GenericImages, List<Place> Places);

        public static readonly PlacesFile Data = JsonSerializer.Deserialize<PlacesFile>(
            File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Data", "places.json")),
            new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

        // Le foto di ogni tipo si alternano, così due ristoranti vicini non hanno la stessa
        private static readonly Dictionary<string, CardImage> GenericImageById = Data.Places
            .GroupBy(p => (p.City, Key: Data.GenericImages.ContainsKey(p.Id) ? p.Id : p.Badge["en"]))
            .Where(g => Data.GenericImages.ContainsKey(g.Key.Key))
            .SelectMany(g => g.Select((p, i) => (p.Id, Image: Data.GenericImages[g.Key.Key][i % Data.GenericImages[g.Key.Key].Count])))
            .ToDictionary(x => x.Id, x => x.Image);

        // Per i luoghi trovati dal vivo (altre città): chiesa se lo dice il nome, altrimenti la foto della categoria
        public static CardImage? GenericFor(string? name, string category) =>
            Data.GenericImages.GetValueOrDefault(Regex.IsMatch(name ?? "", @"\b(chiesa|church|kirche|santa|san|santo|madonna|pieve|basilica|duomo|cattedrale|cathedral|abbazia|abbey)\b", RegexOptions.IgnoreCase)
                ? "Church" : category)?[0];

        // category: già passata da CategoryMapper; null = tutte
        public static List<(string Category, EppoiUnifiedCardDTO Card)> For(string city, string langCode, string? category = null) =>
            Data.Places
                .Where(p => p.City.Equals(city, StringComparison.OrdinalIgnoreCase))
                .Select(p => (Category: CategoryMapper.Map(p.Category), Card: ToCard(p, langCode)))
                .Where(x => category == null || x.Category == category)
                .ToList();

        public static EppoiUnifiedCardDTO? Find(string id, string langCode) =>
            Data.Places.FirstOrDefault(p => p.Id == id) is { } place ? ToCard(place, langCode) : null;

        private static EppoiUnifiedCardDTO ToCard(Place p, string langCode)
        {
            string Text(Dictionary<string, string> t) => t.GetValueOrDefault(langCode) ?? t["en"];
            return new EppoiUnifiedCardDTO
            {
                EntityId = p.Id,
                EntityName = Text(p.Name),
                BadgeText = Text(p.Badge),
                Description = Text(p.Description),
                Notice = p.Notice == null ? null : Text(p.Notice),
                Address = p.Address,
                ImagePath = p.Images?.FirstOrDefault()?.Url,
                Images = p.Images ?? new(),
                GenericImage = GenericImageById.GetValueOrDefault(p.Id),
                OpeningHours = p.OpeningHours,
                Phone = p.Phone,
                Email = p.Email,
                Website = p.Website,
                SourceName = p.SourceName,
                SourceUrl = p.SourceUrl,
                CheckedOn = Data.CheckedOn,
                Latitude = p.Latitude,
                Longitude = p.Longitude,
                Language = langCode,
                Municipality = p.City
            };
        }
    }
}
