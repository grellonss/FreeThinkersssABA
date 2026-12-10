using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using CulturalGuideBACKEND.Controllers;
using CulturalGuideBACKEND.Data;
using CulturalGuideBACKEND.Models;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace CulturalGuideBACKEND.Tests.Controllers
{
    public class AnnouncementsControllerTests
    {
        private const string Referee = "referee@unicam.it";

        private static (AnnouncementsController controller, AppDbContext db) Create(string? email)
        {
            var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
            var config = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?> { { "Referees:camerino:0", Referee } })
                .Build();
            var claims = email == null ? Array.Empty<Claim>() : new[] { new Claim(ClaimTypes.Email, email) };
            var controller = new AnnouncementsController(db, config)
            {
                ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(claims, "test")) }
                }
            };
            return (controller, db);
        }

        private static AnnouncementRequest Request(string city = "Camerino", string? link = null) =>
            new() { City = city, Title = "Welcome day", Body = "Monday at 10:00 in the Aula Magna.", Link = link };

        [Fact]
        public async Task Referee_can_publish_for_their_city()
        {
            var (controller, db) = Create(Referee);

            var result = await controller.Create(Request(link: "https://www.unicam.it"));

            result.Should().BeOfType<OkObjectResult>();
            db.Announcements.Single().City.Should().Be("camerino");
        }

        [Fact]
        public async Task Other_users_and_other_cities_are_forbidden()
        {
            var (student, _) = Create("student@example.com");
            (await student.Create(Request())).Should().BeOfType<ForbidResult>();

            var (referee, _) = Create(Referee);
            (await referee.Create(Request(city: "Olten"))).Should().BeOfType<ForbidResult>();
        }

        [Fact]
        public async Task Links_must_be_web_addresses()
        {
            var (controller, db) = Create(Referee);

            (await controller.Create(Request(link: "javascript:alert(1)"))).Should().BeOfType<BadRequestObjectResult>();
            db.Announcements.Should().BeEmpty();
        }

        [Fact]
        public async Task List_is_filtered_by_city_and_delete_needs_the_referee()
        {
            var (controller, db) = Create(Referee);
            await controller.Create(Request());
            db.Announcements.Add(new Announcement { City = "olten", Title = "x", Body = "y", AuthorEmail = "a", CreatedAt = DateTime.UtcNow });
            await db.SaveChangesAsync();

            var list = (OkObjectResult)await controller.Get(" CAMERINO ");
            ((IEnumerable<object>)list.Value!).Should().HaveCount(1);

            var oltenId = db.Announcements.Single(a => a.City == "olten").Id;
            (await controller.Delete(oltenId)).Should().BeOfType<ForbidResult>();
            var camerinoId = db.Announcements.Single(a => a.City == "camerino").Id;
            (await controller.Delete(camerinoId)).Should().BeOfType<NoContentResult>();
        }
    }
}
