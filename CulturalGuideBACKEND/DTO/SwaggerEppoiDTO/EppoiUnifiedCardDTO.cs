namespace CulturalGuideBACKEND.DTO.SwaggerEppoiDTO
{
    public record CardImage(string Url, string? Author = null, string? License = null, string? Page = null);

    public class EppoiUnifiedCardDTO
    {
        public string? EntityId { get; set; }
        public string? EntityName { get; set; }
        public string? ImagePath { get; set; }
        public List<CardImage> Images { get; set; } = new();
        // Foto di un posto dello stesso tipo: il frontend la mostra, con etichetta, solo se mancano le foto vere
        public CardImage? GenericImage { get; set; }
        public string? BadgeText { get; set; }
        public string? Address { get; set; }

        public string? Classification { get; set; }
        public string? Date { get; set; }
        public string? Description { get; set; }
        public string? Notice { get; set; }
        // Sintassi OpenStreetMap, es. "Tu-Su 10:00-13:00; Mo off": il frontend la traduce
        public string? OpeningHours { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Website { get; set; }
        public string? SourceName { get; set; }
        public string? SourceUrl { get; set; }
        public string? CheckedOn { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }

        public EppoiMunicipalitiesDTO? MunicipalityData { get; set; }

        public string Language { get; set; } = string.Empty;
        public string Municipality { get; set; } = string.Empty;
    }
}
