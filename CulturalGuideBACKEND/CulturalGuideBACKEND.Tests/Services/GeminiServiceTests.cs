using System.Net.Http;
using System.Threading.Tasks;
using CulturalGuideBACKEND.Services;
using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace CulturalGuideBACKEND.Tests.Services
{
    public class GeminiServiceTests
    {
        private static GeminiService WithoutKey()
        {
            var http = new Mock<IHttpClientFactory>();
            http.Setup(f => f.CreateClient(It.IsAny<string>())).Returns(new HttpClient());
            return new GeminiService(http.Object, new ConfigurationBuilder().Build(), NullLogger<GeminiService>.Instance);
        }

        [Theory]
        [InlineData("What do I need to do in my first week?", "en", "Tax code", "Enrolment")]
        [InlineData("Cosa devo fare nella prima settimana?", "it", "Codice fiscale", "Iscrizione")]
        [InlineData("Was muss ich in der ersten Woche erledigen?", "de", "Steuernummer", "Einschreibung")]
        public async Task First_week_question_lists_the_steps_with_the_tax_code_first(string question, string lang, string first, string second)
        {
            var answer = await WithoutKey().GenerateResponseAsync(question, "Camerino", lang, "");

            answer.Should().Contain("1. **" + first).And.Contain("2. **" + second);
            answer.Should().Contain("https://www.agenziaentrate.gov.it").And.Contain("https://international.unicam.it");
        }

        [Fact]
        public async Task Other_questions_and_other_cities_keep_the_previous_answer()
        {
            (await WithoutKey().GenerateResponseAsync("Where can I eat?", "Camerino", "en", "")).Should().NotContain("agenziaentrate");
            (await WithoutKey().GenerateResponseAsync("What do I need to do in my first week?", "Olten", "en", "")).Should().NotContain("agenziaentrate");
        }
    }
}
