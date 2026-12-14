using System.Text.Json;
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

        public record PlacesFile(string CheckedOn, List<Place> Places);

        public static readonly PlacesFile Data = JsonSerializer.Deserialize<PlacesFile>(
            File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Data", "places.json")),
            new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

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
