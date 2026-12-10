using System.ComponentModel.DataAnnotations;

namespace CulturalGuideBACKEND.Models
{
    /// <summary>An announcement published by the university referee of a destination.</summary>
    public class Announcement
    {
        public int Id { get; set; }

        /// <summary>Destination in lower case, e.g. "camerino" or "olten".</summary>
        public string City { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Body { get; set; } = string.Empty;
        public string? Link { get; set; }
        public string AuthorEmail { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    /// <summary>Body of POST /api/announcements.</summary>
    public class AnnouncementRequest
    {
        [Required, StringLength(80)]
        public string City { get; set; } = string.Empty;

        [Required, StringLength(120, MinimumLength = 3)]
        public string Title { get; set; } = string.Empty;

        [Required, StringLength(1000, MinimumLength = 3)]
        public string Body { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Link { get; set; }
    }
}
