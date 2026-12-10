using System.Security.Claims;
using CulturalGuideBACKEND.Data;
using CulturalGuideBACKEND.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CulturalGuideBACKEND.Controllers;

/// <summary>
/// Announcements for incoming students. Everyone can read them; only the university referee
/// of a destination (configured under "Referees:{city}") can publish or delete them.
/// </summary>
[ApiController]
[Route("api/announcements")]
public class AnnouncementsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AnnouncementsController(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    /// <summary>Latest announcements for a destination, newest first.</summary>
    [AllowAnonymous]
    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] string city)
    {
        var key = Normalize(city);
        var items = await _db.Announcements
            .Where(a => a.City == key)
            .OrderByDescending(a => a.CreatedAt)
            .Take(20)
            .ToListAsync();
        // SQLite restituisce date senza fuso: le marchiamo come UTC così il browser le converte bene
        return Ok(items.Select(a => new { a.Id, a.Title, a.Body, a.Link, CreatedAt = DateTime.SpecifyKind(a.CreatedAt, DateTimeKind.Utc) }));
    }

    /// <summary>Whether the signed-in user is the referee of this destination.</summary>
    [Authorize]
    [HttpGet("can-post")]
    public IActionResult CanPost([FromQuery] string city) => Ok(new { canPost = IsReferee(city) });

    /// <summary>Publish an announcement (referee only).</summary>
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AnnouncementRequest request)
    {
        if (!IsReferee(request.City)) return Forbid();

        var link = string.IsNullOrWhiteSpace(request.Link) ? null : request.Link.Trim();
        if (link != null && !(Uri.TryCreate(link, UriKind.Absolute, out var uri) && (uri.Scheme == "https" || uri.Scheme == "http")))
            return BadRequest("The link must be a full http or https address.");

        var announcement = new Announcement
        {
            City = Normalize(request.City),
            Title = request.Title.Trim(),
            Body = request.Body.Trim(),
            Link = link,
            AuthorEmail = User.FindFirst(ClaimTypes.Email)!.Value,
            CreatedAt = DateTime.UtcNow
        };
        _db.Announcements.Add(announcement);
        await _db.SaveChangesAsync();

        return Ok(new { announcement.Id, announcement.Title, announcement.Body, announcement.Link, announcement.CreatedAt });
    }

    /// <summary>Delete an announcement (referee of its destination only).</summary>
    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var announcement = await _db.Announcements.FindAsync(id);
        if (announcement == null) return NotFound();
        if (!IsReferee(announcement.City)) return Forbid();

        _db.Announcements.Remove(announcement);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static string Normalize(string? city) => (city ?? string.Empty).Trim().ToLowerInvariant();

    private bool IsReferee(string? city)
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value;
        var referees = _config.GetSection($"Referees:{Normalize(city)}").Get<string[]>() ?? Array.Empty<string>();
        return email != null && referees.Contains(email, StringComparer.OrdinalIgnoreCase);
    }
}
