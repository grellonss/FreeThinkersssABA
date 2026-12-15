using CulturalGuideBACKEND.DTO.SwaggerEppoiDTO;
using CulturalGuideBACKEND.Services.SwaggerEppoiService;
using FluentAssertions;
using Xunit;

namespace CulturalGuideBACKEND.Tests.Services
{
    public class LocalPlacesTests
    {
        [Fact]
        public void Every_place_has_three_languages_a_source_and_credited_photos()
        {
            LocalPlaces.Data.Places.Select(p => p.Id).Should().OnlyHaveUniqueItems();
            foreach (var p in LocalPlaces.Data.Places)
            {
                foreach (var text in new[] { p.Name, p.Badge, p.Description, p.Notice }.OfType<Dictionary<string, string>>())
                    new[] { "it", "en", "de" }.Should().OnlyContain(l => !string.IsNullOrWhiteSpace(text.GetValueOrDefault(l)), p.Id);
                p.SourceUrl.Should().StartWith("https://", p.Id);
            }
            foreach (var photo in LocalPlaces.Data.Places.SelectMany(p => p.Images ?? new()).Concat(LocalPlaces.Data.GenericImages.Values.SelectMany(x => x)))
            {
                photo.Url.Should().Contain("wikimedia.org");
                photo.Author.Should().NotBeNullOrWhiteSpace(photo.Url);
                photo.License.Should().NotBeNullOrWhiteSpace(photo.Url);
            }
        }

        [Fact]
        public void Every_place_has_a_generic_photo_kept_apart_from_its_own()
        {
            var cards = LocalPlaces.For("Camerino", "en").Concat(LocalPlaces.For("Olten", "en")).Select(x => x.Card).ToList();
            cards.Should().OnlyContain(c => c.GenericImage != null && (c.ImagePath == null) == (c.Images.Count == 0));
            LocalPlaces.GenericFor("Santa Maria del Soccorso, Petriolo", "art-culture").Should().Be(LocalPlaces.Data.GenericImages["Church"][0]);
            LocalPlaces.GenericFor("Palazzo Buonaccorsi", "art-culture").Should().NotBeNull();

            var restaurants = LocalPlaces.For("Camerino", "en").Select(x => x.Card).Where(c => c.BadgeText == "Restaurant").ToList();
            restaurants.Zip(restaurants.Skip(1)).Should().OnlyContain(x => x.First.GenericImage != x.Second.GenericImage);
        }

        [Fact]
        public void Cards_come_in_the_requested_language_and_category()
        {
            LocalPlaces.For("camerino", "de", "art-culture").Should().Contain(x => x.Card.EntityName == "Herzogspalast").And.OnlyContain(x => x.Category == "art-culture");
            LocalPlaces.For("Urbino", "it").Should().BeEmpty();
        }

        [Theory]
        [InlineData("Palazzo Ducale", "palazzo di Urbino", "art-culture", true)]
        [InlineData("Alte Brücke (Olten)", "Holzbrücke über die Aare", "art-culture", true)]
        [InlineData("Monte Igno", "montagna italiana", "nature", true)]
        [InlineData("Castelraimondo", "comune italiano", "art-culture", false)]
        [InlineData("Palazzo Ducale", "palazzo di Urbino", "nature", false)]
        [InlineData("Palazzo Ducale", "palazzo di Urbino", "eat-and-drink", false)]
        public void Wikipedia_pages_only_enter_the_category_they_belong_to(string title, string description, string category, bool fits)
        {
            SwaggerEppoiApiService.FitsCategory(title, description, category).Should().Be(fits);
        }

        [Theory]
        [InlineData("Pfarrkirche St. Martin", "St. Martin", 47.3510, true)]
        [InlineData("Pfarrkirche St. Martin", "St. Martin", 47.4000, false)]
        [InlineData("Palazzo Riva", "Palazzo Civico", 47.3510, false)]
        public void The_same_place_from_two_sources_is_shown_once(string a, string b, double latitude, bool same)
        {
            SwaggerEppoiApiService.SamePlace(
                new EppoiUnifiedCardDTO { EntityName = a, Latitude = 47.3510, Longitude = 7.8986 },
                new EppoiUnifiedCardDTO { EntityName = b, Latitude = latitude, Longitude = 7.8986 }, "Olten").Should().Be(same);
        }
    }
}
