using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using CulturalGuideBACKEND.Data;
using CulturalGuideBACKEND.DTO.SwaggerEppoiDTO;
using CulturalGuideBACKEND.Models;

namespace CulturalGuideBACKEND.Services.SwaggerEppoiService
{
    public class SwaggerEppoiApiService : ISwaggerEppoiApiService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;
        private readonly ILogger<SwaggerEppoiApiService> _logger;
        private readonly AppDbContext _db;

        // Predefined Swiss Cities with accurate coordinates and high-res imagery
        private static readonly List<CityLocationInfo> SwissCities = new()
        {
            new("Olten", "SO", "CH", 47.3522, 7.9077, "https://commons.wikimedia.org/wiki/Special:FilePath/Alte%20Br%C3%BCcke%20in%20Olten-20140514.jpg?width=800"),
            new("Lugano", "TI", "CH", 46.0037, 8.9511, "https://images.unsplash.com/photo-1573155993874-d5d48af862ba?w=800&auto=format&fit=crop&q=80"),
            new("Zürich", "ZH", "CH", 47.3769, 8.5417, "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=800&auto=format&fit=crop&q=80"),
            new("Bern", "BE", "CH", 46.9480, 7.4474, "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=800&auto=format&fit=crop&q=80"),
            new("Genève", "GE", "CH", 46.2044, 6.1432, "https://images.unsplash.com/photo-1573157268794-074f636dd81c?w=800&auto=format&fit=crop&q=80"),
            new("Luzern", "LU", "CH", 47.0502, 8.3093, "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=800&auto=format&fit=crop&q=80"),
            new("Basel", "BS", "CH", 47.5596, 7.5886, "https://images.unsplash.com/photo-1573152958734-522207829467?w=800&auto=format&fit=crop&q=80"),
            new("Bellinzona", "TI", "CH", 46.1928, 9.0227, "https://commons.wikimedia.org/wiki/Special:FilePath/Castelgrande_Bellinzona.jpg?width=800"),
            new("Locarno", "TI", "CH", 46.1685, 8.7984, "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80"),
            new("Lausanne", "VD", "CH", 46.5197, 6.6323, "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800&auto=format&fit=crop&q=80"),
            new("Zermatt", "VS", "CH", 45.9765, 7.7491, "https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800&auto=format&fit=crop&q=80"),
            new("St. Moritz", "GR", "CH", 46.4908, 9.8355, "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?w=800&auto=format&fit=crop&q=80"),
            new("Interlaken", "BE", "CH", 46.6863, 7.8632, "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&auto=format&fit=crop&q=80"),
            new("Montreux", "VD", "CH", 46.4312, 6.9107, "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800&auto=format&fit=crop&q=80"),
            new("St. Gallen", "SG", "CH", 47.4245, 9.3767, "https://images.unsplash.com/photo-1513094735237-8f2714d57c13?w=800&auto=format&fit=crop&q=80"),
            new("Ascona", "TI", "CH", 46.1558, 8.7731, "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80"),
            new("Mendrisio", "TI", "CH", 45.8703, 8.9863, "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80"),
            new("Neuchâtel", "NE", "CH", 46.9896, 6.9293, "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=80"),
            new("Sion", "VS", "CH", 46.2331, 7.3606, "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80"),
            new("Chur", "GR", "CH", 46.8508, 9.5320, "https://images.unsplash.com/photo-1491557345352-5929e343eb89?w=800&auto=format&fit=crop&q=80"),
            new("Fribourg", "FR", "CH", 46.8065, 7.1620, "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80"),
            new("Schaffhausen", "SH", "CH", 47.6959, 8.6380, "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&auto=format&fit=crop&q=80"),
            new("Thun", "BE", "CH", 46.7580, 7.6280, "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=80")
        };

        // Predefined Italian Cities (Marche)
        private static readonly List<CityLocationInfo> ItalianCities = new()
        {
            new("Camerino", "MC", "IT", 43.1364, 13.0683, "https://commons.wikimedia.org/wiki/Special:FilePath/Camerino_veduta_04.jpg?width=800"),
            new("Massignano", "AP", "IT", 43.0519, 13.7972, "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&auto=format&fit=crop&q=80"),
            new("Urbino", "PU", "IT", 43.7262, 12.6366, "https://images.unsplash.com/photo-1548625361-19597282b0f4?w=800&auto=format&fit=crop&q=80"),
            new("Ascoli Piceno", "AP", "IT", 42.8546, 13.5758, "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800&auto=format&fit=crop&q=80"),
            new("Macerata", "MC", "IT", 43.3002, 13.4533, "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80"),
            new("Recanati", "MC", "IT", 43.4037, 13.5505, "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop&q=80"),
            new("Ancona", "AN", "IT", 43.6158, 13.5189, "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80"),
            new("San Benedetto del Tronto", "AP", "IT", 42.9467, 13.8828, "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80"),
            new("Fermo", "FM", "IT", 43.1614, 13.7176, "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&auto=format&fit=crop&q=80"),
            new("Pesaro", "PU", "IT", 43.9125, 12.9155, "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=80"),
            new("Jesi", "AN", "IT", 43.5225, 13.2439, "https://images.unsplash.com/photo-1513094735237-8f2714d57c13?w=800&auto=format&fit=crop&q=80"),
            new("Loreto", "AN", "IT", 43.4419, 13.6094, "https://commons.wikimedia.org/wiki/Special:FilePath/Santuario_della_Santa_Casa_di_Loreto.jpg?width=800"),
            new("Senigallia", "AN", "IT", 43.7144, 13.2183, "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80")
        };

        public SwaggerEppoiApiService(
            IHttpClientFactory httpClientFactory,
            IConfiguration config,
            ILogger<SwaggerEppoiApiService> logger,
            AppDbContext db)
        {
            _httpClient = httpClientFactory.CreateClient();
            _httpClient.DefaultRequestHeaders.Add("User-Agent", "CulturalGuide/3.0 (DualSwissItalian; info@culturalguide.eu)");
            _config = config;
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _db = db;
        }

        public record CityLocationInfo(string Name, string ProvinceOrCanton, string Country, double Latitude, double Longitude, string Image);

        public static string CleanMunicipality(string? name)
        {
            if (string.IsNullOrWhiteSpace(name)) return "Olten";
            var clean = name.Trim();

            // Strip typical prefixes if present
            string[] prefixes = { "Comune di ", "Commune di ", "Commune de ", "Gemeinde ", "Comune ", "Commune " };
            foreach (var p in prefixes)
            {
                if (clean.StartsWith(p, StringComparison.OrdinalIgnoreCase))
                {
                    clean = clean.Substring(p.Length).Trim();
                    break;
                }
            }

            // If it ends with code in parenthesis like " (TI)", " (MC)", extract the city name
            var parenIdx = clean.IndexOf('(');
            if (parenIdx > 0)
            {
                clean = clean.Substring(0, parenIdx).Trim();
            }

            return string.IsNullOrWhiteSpace(clean) ? "Olten" : clean;
        }

        public static bool IsItalianDestination(string? municipality, string? country = null)
        {
            if (!string.IsNullOrWhiteSpace(country))
            {
                if (country.Equals("IT", StringComparison.OrdinalIgnoreCase) ||
                    country.Equals("Italia", StringComparison.OrdinalIgnoreCase) ||
                    country.Equals("Italy", StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }

            if (string.IsNullOrWhiteSpace(municipality)) return false;
            var clean = CleanMunicipality(municipality);
            return ItalianCities.Any(c => c.Name.Equals(clean, StringComparison.OrdinalIgnoreCase) ||
                                          clean.Contains(c.Name, StringComparison.OrdinalIgnoreCase) ||
                                          c.Name.Contains(clean, StringComparison.OrdinalIgnoreCase));
        }

        private CityLocationInfo ResolveCity(string? municipality, string? country = null)
        {
            var clean = CleanMunicipality(municipality);
            var isIt = IsItalianDestination(clean, country);

            if (isIt)
            {
                var matchIt = ItalianCities.FirstOrDefault(c => c.Name.Equals(clean, StringComparison.OrdinalIgnoreCase));
                if (matchIt != null) return matchIt;

                var partialIt = ItalianCities.FirstOrDefault(c => c.Name.Contains(clean, StringComparison.OrdinalIgnoreCase) || clean.Contains(c.Name, StringComparison.OrdinalIgnoreCase));
                if (partialIt != null) return partialIt;

                // Default to Camerino (MC) for Italian destinations
                return ItalianCities[0];
            }

            var matchCh = SwissCities.FirstOrDefault(c => c.Name.Equals(clean, StringComparison.OrdinalIgnoreCase));
            if (matchCh != null) return matchCh;

            var partialCh = SwissCities.FirstOrDefault(c => c.Name.Contains(clean, StringComparison.OrdinalIgnoreCase) || clean.Contains(c.Name, StringComparison.OrdinalIgnoreCase));
            if (partialCh != null) return partialCh;

            // Default to Olten (SO) for Swiss destinations
            return SwissCities[0];
        }

        // =====================
        // MUNICIPALITIES
        // =====================
        public async Task<IEnumerable<EppoiMunicipalitiesDTO>> GetMunicipalitiesIntoDbAsync()
        {
            int added = 0;
            // Seed Swiss cities
            foreach (var city in SwissCities)
            {
                string legalName = $"{city.Name} ({city.ProvinceOrCanton})";
                bool exists = await _db.Municipalities.AnyAsync(x => x.LegalName == legalName || x.LegalName == city.Name);
                if (!exists)
                {
                    _db.Municipalities.Add(new Municipality
                    {
                        LegalName = legalName,
                        ImagePath = city.Image
                    });
                    added++;
                }
            }

            // Seed Italian cities
            foreach (var city in ItalianCities)
            {
                string legalName = $"{city.Name} ({city.ProvinceOrCanton})";
                bool exists = await _db.Municipalities.AnyAsync(x => x.LegalName == legalName || x.LegalName == city.Name);
                if (!exists)
                {
                    _db.Municipalities.Add(new Municipality
                    {
                        LegalName = legalName,
                        ImagePath = city.Image
                    });
                    added++;
                }
            }

            if (added > 0)
            {
                await _db.SaveChangesAsync();
                _logger.LogInformation($"Seeded {added} Swiss & Italian municipalities into SQLite DB.");
            }

            return await GetMunicipalitiesAsync();
        }

        public async Task<IEnumerable<EppoiMunicipalitiesDTO>> GetMunicipalitiesAsync(string? country = null)
        {
            var isIt = country?.Equals("IT", StringComparison.OrdinalIgnoreCase) == true;
            var isCh = country?.Equals("CH", StringComparison.OrdinalIgnoreCase) == true;

            var list = new List<EppoiMunicipalitiesDTO>();

            if (isIt)
            {
                return ItalianCities.Select(c => new EppoiMunicipalitiesDTO
                {
                    LegalName = $"{c.Name} ({c.ProvinceOrCanton})",
                    Canton = c.ProvinceOrCanton,
                    Country = "IT",
                    Latitude = c.Latitude,
                    Longitude = c.Longitude,
                    ImagePath = c.Image
                }).ToList();
            }

            if (isCh)
            {
                return SwissCities.Select(c => new EppoiMunicipalitiesDTO
                {
                    LegalName = $"{c.Name} ({c.ProvinceOrCanton})",
                    Canton = c.ProvinceOrCanton,
                    Country = "CH",
                    Latitude = c.Latitude,
                    Longitude = c.Longitude,
                    ImagePath = c.Image
                }).ToList();
            }

            // Both countries (Olten and Camerino at top)
            list.AddRange(SwissCities.Select(c => new EppoiMunicipalitiesDTO
            {
                LegalName = $"{c.Name} ({c.ProvinceOrCanton})",
                Canton = c.ProvinceOrCanton,
                Country = "CH",
                Latitude = c.Latitude,
                Longitude = c.Longitude,
                ImagePath = c.Image
            }));

            list.AddRange(ItalianCities.Select(c => new EppoiMunicipalitiesDTO
            {
                LegalName = $"{c.Name} ({c.ProvinceOrCanton})",
                Canton = c.ProvinceOrCanton,
                Country = "IT",
                Latitude = c.Latitude,
                Longitude = c.Longitude,
                ImagePath = c.Image
            }));

            return list;
        }

        public Task<IEnumerable<EppoiMunicipalitiesDTO>> GetMunicipalitiesAsync() => GetMunicipalitiesAsync(null);

        public async Task<IEnumerable<EppoiMunicipalitiesDTO>> SearchMunicipalitiesAsync(string query, string? country = null)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return await GetMunicipalitiesAsync(country);
            }

            var cleanQuery = query.Trim();
            var matches = new List<EppoiMunicipalitiesDTO>();

            var allowCh = string.IsNullOrWhiteSpace(country) || country.Equals("CH", StringComparison.OrdinalIgnoreCase);
            var allowIt = string.IsNullOrWhiteSpace(country) || country.Equals("IT", StringComparison.OrdinalIgnoreCase);

            if (allowCh)
            {
                matches.AddRange(SwissCities
                    .Where(c => c.Name.Contains(cleanQuery, StringComparison.OrdinalIgnoreCase) ||
                                c.ProvinceOrCanton.Equals(cleanQuery, StringComparison.OrdinalIgnoreCase))
                    .Select(c => new EppoiMunicipalitiesDTO
                    {
                        LegalName = $"{c.Name} ({c.ProvinceOrCanton})",
                        ImagePath = c.Image,
                        Canton = c.ProvinceOrCanton,
                        Country = "CH",
                        Latitude = c.Latitude,
                        Longitude = c.Longitude
                    }));
            }

            if (allowIt)
            {
                matches.AddRange(ItalianCities
                    .Where(c => c.Name.Contains(cleanQuery, StringComparison.OrdinalIgnoreCase) ||
                                c.ProvinceOrCanton.Equals(cleanQuery, StringComparison.OrdinalIgnoreCase))
                    .Select(c => new EppoiMunicipalitiesDTO
                    {
                        LegalName = $"{c.Name} ({c.ProvinceOrCanton})",
                        ImagePath = c.Image,
                        Canton = c.ProvinceOrCanton,
                        Country = "IT",
                        Latitude = c.Latitude,
                        Longitude = c.Longitude
                    }));
            }

            // If Swiss search requested or generic search, also try GeoAdmin
            if (allowCh && matches.Count < 5)
            {
                try
                {
                    var geoUrl = $"https://api3.geo.admin.ch/rest/services/ech/SearchServer?type=locations&origins=gg25&searchText={Uri.EscapeDataString(cleanQuery)}";
                    var geoResponse = await _httpClient.GetAsync(geoUrl);
                    if (geoResponse.IsSuccessStatusCode)
                    {
                        var content = await geoResponse.Content.ReadAsStringAsync();
                        using var doc = JsonDocument.Parse(content);
                        if (doc.RootElement.TryGetProperty("results", out var resultsElement))
                        {
                            foreach (var res in resultsElement.EnumerateArray())
                            {
                                if (res.TryGetProperty("attrs", out var attrs))
                                {
                                    var label = attrs.TryGetProperty("label", out var lbl) ? lbl.GetString() ?? "" : "";
                                    label = Regex.Replace(label, "<.*?>", string.Empty).Trim();
                                    var lat = attrs.TryGetProperty("lat", out var lt) ? lt.GetDouble() : 47.3;
                                    var lon = attrs.TryGetProperty("lon", out var ln) ? ln.GetDouble() : 7.9;
                                    var detail = attrs.TryGetProperty("detail", out var dt) ? dt.GetString() ?? "" : "";
                                    var canton = detail.Split(' ').LastOrDefault()?.ToUpperInvariant() ?? "CH";

                                    if (!matches.Any(m => m.LegalName.Equals(label, StringComparison.OrdinalIgnoreCase)))
                                    {
                                        matches.Add(new EppoiMunicipalitiesDTO
                                        {
                                            LegalName = label,
                                            ImagePath = "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=800&auto=format&fit=crop&q=80",
                                            Canton = canton,
                                            Country = "CH",
                                            Latitude = lat,
                                            Longitude = lon
                                        });
                                    }
                                }
                            }
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "GeoAdmin search failed for query: {Query}", query);
                }
            }

            return matches;
        }

        public Task<IEnumerable<EppoiMunicipalitiesDTO>> SearchMunicipalitiesAsync(string query) => SearchMunicipalitiesAsync(query, null);

        // =====================
        // CATEGORIES
        // =====================
        public Task<IEnumerable<EppoiCategoriesDTO>> GetCategoriesAsync(string municipality, string language)
        {
            var isIt = language?.StartsWith("it", StringComparison.OrdinalIgnoreCase) ?? true;
            var isDe = language?.StartsWith("de", StringComparison.OrdinalIgnoreCase) ?? false;

            var categories = new List<EppoiCategoriesDTO>
            {
                new()
                {
                    Category = "artculture",
                    Label = isIt ? "Arte, Musei e Monumenti" : (isDe ? "Kunst, Museen & Denkmäler" : "Art, Museums & Heritage"),
                    ImagePath = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "nature",
                    Label = isIt ? "Natura, Laghi e Vette Alpine" : (isDe ? "Natur, Seen & Alpengipfel" : "Nature, Lakes & Alpine Peaks"),
                    ImagePath = "https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "eatanddrink",
                    Label = isIt ? "Enogastronomia, Grotti e Fondue" : (isDe ? "Gastronomie, Grotti & Fondue" : "Gastronomy, Grotti & Fondue"),
                    ImagePath = "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "routes",
                    Label = isIt ? "Itinerari Panoramici e Sentieri" : (isDe ? "Panoramowege & Wanderrouten" : "Scenic Trails & Routes"),
                    ImagePath = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "typicalproducts",
                    Label = isIt ? "Prodotti Tipici, Cioccolato e Formaggi" : (isDe ? "Schweizer Schokolade & Käse" : "Swiss Chocolate & Cheese"),
                    ImagePath = "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "events",
                    Label = isIt ? "Eventi, Festival e Tradizioni" : (isDe ? "Events, Festivals & Traditionen" : "Events, Festivals & Traditions"),
                    ImagePath = "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "sleep",
                    Label = isIt ? "Ospitalità, Chalet e Grand Hotel" : (isDe ? "Hotels, Chalets & Unterkünfte" : "Hotels, Chalets & Stays"),
                    ImagePath = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "shopping",
                    Label = isIt ? "Shopping, Orologeria e Boutique" : (isDe ? "Shopping, Uhrmacherei & Boutiquen" : "Shopping, Watches & Boutiques"),
                    ImagePath = "https://images.unsplash.com/photo-1513094735237-8f2714d57c13?w=600&auto=format&fit=crop&q=80"
                },
                new()
                {
                    Category = "entertainmentleisure",
                    Label = isIt ? "Svago, Terme e Treni Panoramici" : (isDe ? "Freizeit, Wellness & Panoramazüge" : "Leisure, Thermal Spas & Trains"),
                    ImagePath = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80"
                }
            };

            return Task.FromResult<IEnumerable<EppoiCategoriesDTO>>(categories);
        }

        // =====================
        // EAT AND DRINKS (For compatibility)
        // =====================
        public async Task<IEnumerable<EppoiEatAndDrinksDTO>> GetEatAndDrinksAsync(string municipality, string language)
        {
            var cards = await GetCategoryCardsAsync("eatanddrink", municipality, language);
            return cards.Select(c => new EppoiEatAndDrinksDTO
            {
                EntityId = c.EntityId ?? Guid.NewGuid().ToString(),
                EntityName = c.EntityName ?? "",
                ImagePath = c.ImagePath,
                BadgeText = c.BadgeText,
                Address = c.Address,
                Description = c.Description,
                Latitude = c.Latitude,
                Longitude = c.Longitude
            }).ToList();
        }

        // =====================
        // CATEGORY CARDS MAIN FETCH
        // =====================
        public async Task<IEnumerable<EppoiUnifiedCardDTO>> GetCategoryCardsAsync(string category, string municipality, string language, string? country = null)
        {
            var cleanCity = CleanMunicipality(municipality);
            var isItalian = IsItalianDestination(cleanCity, country);
            var cityInfo = ResolveCity(cleanCity, country);
            var langCode = LangCode(language);

            var normalizedCategory = CategoryMapper.Map(category);

            // 1. Dati verificati a mano, se ci sono per questa città e categoria
            var local = LocalPlaces.For(cityInfo.Name, langCode, normalizedCategory);
            if (local.Any()) return local.Select(x => x.Card).ToList();

            // 2. Cache nel DB
            var cached = (await _db.CardItemDetails
                    .Where(c => c.Municipality == cleanCity && c.Category == normalizedCategory && c.Language == langCode)
                    .ToListAsync())
                .Select(c => FromPayload(c.JsonPayload)).OfType<EppoiUnifiedCardDTO>().ToList();
            if (cached.Count >= 3) return WithGenericImages(cached);

            // 3. Fonti dal vivo. Nessun riempitivo: se non c'è niente, la categoria resta vuota.
            var results = isItalian
                ? await FetchFromEppoiMarcheAsync(cleanCity, normalizedCategory, langCode)
                : await FetchFromGeoAdminAsync(cleanCity, normalizedCategory, langCode);
            foreach (var w in await FetchFromWikipediaAsync(cityInfo, normalizedCategory, langCode))
            {
                // Stesso luogo in due fonti: teniamo Wikipedia, che ha il testo, con l'indirizzo dell'altra
                var twin = results.FirstOrDefault(r => SamePlace(r, w, cityInfo.Name));
                if (twin != null)
                {
                    w.Address ??= twin.Address;
                    w.Images = w.Images.Concat(twin.Images).Take(6).ToList();
                    w.ImagePath ??= twin.ImagePath;
                    results.Remove(twin);
                }
                results.Add(w);
            }

            // Prima le schede con foto
            results = results.OrderByDescending(r => r.ImagePath != null).ToList();
            await SaveCardsToDbAsync(results, cleanCity, normalizedCategory, langCode);
            return WithGenericImages(results);

            List<EppoiUnifiedCardDTO> WithGenericImages(List<EppoiUnifiedCardDTO> cards)
            {
                foreach (var card in cards) card.GenericImage = LocalPlaces.GenericFor(card.EntityName, normalizedCategory);
                return cards;
            }
        }

        public static bool SamePlace(EppoiUnifiedCardDTO a, EppoiUnifiedCardDTO b, string city)
        {
            if (string.Equals(a.EntityName, b.EntityName, StringComparison.OrdinalIgnoreCase)) return true;
            // Entro circa 100 metri e con una parola del nome in comune
            return Math.Abs(a.Latitude - b.Latitude ?? 1) < 0.001 && Math.Abs(a.Longitude - b.Longitude ?? 1) < 0.0013
                && NameWords(a.EntityName, city).Intersect(NameWords(b.EntityName, city), StringComparer.OrdinalIgnoreCase).Any();
        }

        private static List<string> NameWords(string? name, string city) =>
            Regex.Matches((name ?? "").Replace(city, "", StringComparison.OrdinalIgnoreCase), @"\p{L}{5,}").Select(m => m.Value)
                .Where(w => !GenericWords.Contains(w)).ToList();

        // Parole che da sole non identificano un luogo
        private static readonly HashSet<string> GenericWords = new(StringComparer.OrdinalIgnoreCase) { "chiesa", "santa", "palazzo", "castello", "museo", "church", "palace", "castle", "museum", "kirche", "schloss", "parrocchiale" };

        private static string LangCode(string? language) => language?.ToLowerInvariant() switch
        {
            var s when s != null && s.StartsWith("de") => "de",
            var s when s != null && s.StartsWith("en") => "en",
            var s when s != null && s.StartsWith("fr") => "fr",
            _ => "it"
        };

        private static EppoiUnifiedCardDTO? FromPayload(string? json)
        {
            if (string.IsNullOrWhiteSpace(json)) return null;
            try { return JsonSerializer.Deserialize<EppoiUnifiedCardDTO>(json); }
            catch (JsonException) { return null; }
        }

        public Task<IEnumerable<EppoiUnifiedCardDTO>> GetCategoryCardsAsync(string category, string municipality, string language)
            => GetCategoryCardsAsync(category, municipality, language, null);

        // =====================
        // EPPOI MARCHE API (ITALY)
        // =====================
        private async Task<List<EppoiUnifiedCardDTO>> FetchFromEppoiMarcheAsync(string cleanCity, string category, string langCode)
        {
            var list = new List<EppoiUnifiedCardDTO>();
            try
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(2500));
                string ep = category switch
                {
                    "artculture" => "art-culture",
                    "nature" => "nature",
                    "events" => "events",
                    "sleep" => "sleep",
                    "shopping" => "shopping",
                    "entertainmentleisure" => "entertainment-leisure",
                    "eatanddrink" => "eat-and-drinks",
                    "typicalproducts" => "typical-products",
                    "routes" => "routes",
                    _ => category
                };

                var url = $"https://apispm.eppoi.io/api/{ep}/card-list?municipality={Uri.EscapeDataString(cleanCity)}&language={langCode}";
                var response = await _httpClient.GetAsync(url, cts.Token);
                if (response.IsSuccessStatusCode)
                {
                    var content = await response.Content.ReadAsStringAsync(cts.Token);
                    using var doc = JsonDocument.Parse(content);
                    if (doc.RootElement.ValueKind == JsonValueKind.Array)
                    {
                        foreach (var el in doc.RootElement.EnumerateArray())
                        {
                            var id = el.TryGetProperty("entityId", out var idProp) ? idProp.GetString() : Guid.NewGuid().ToString();
                            var name = el.TryGetProperty("entityName", out var nProp) ? nProp.GetString() : null;
                            if (string.IsNullOrWhiteSpace(name) && el.TryGetProperty("title", out var tProp))
                            {
                                name = tProp.GetString();
                            }
                            if (string.IsNullOrWhiteSpace(name)) continue;

                            var badge = el.TryGetProperty("badgeText", out var bProp) ? bProp.GetString() : null;
                            var addr = el.TryGetProperty("address", out var aProp) ? aProp.GetString() : null;
                            var desc = el.TryGetProperty("description", out var dProp) ? dProp.GetString() : badge;
                            var img = el.TryGetProperty("imagePath", out var imgProp) ? imgProp.GetString() : null;
                            if (!string.IsNullOrWhiteSpace(img) && !img.StartsWith("http", StringComparison.OrdinalIgnoreCase))
                            {
                                img = $"https://eppoi.io{img}";
                            }
                            list.Add(new EppoiUnifiedCardDTO
                            {
                                EntityId = id,
                                EntityName = name,
                                BadgeText = badge,
                                Address = addr,
                                ImagePath = img,
                                Description = desc,
                                SourceName = "Eppoi",
                                SourceUrl = "https://eppoi.io",
                                Language = langCode,
                                Municipality = cleanCity
                            });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning("Eppoi Marche API unreachable or timed out for {City}/{Category}: {Msg}", cleanCity, category, ex.Message);
            }
            return list;
        }

        // =====================
        // GEO.ADMIN.CH CULTURAL HERITAGE (KGS INVENTAR)
        // =====================
        private async Task<List<EppoiUnifiedCardDTO>> FetchFromGeoAdminAsync(string cleanCity, string category, string langCode)
        {
            var list = new List<EppoiUnifiedCardDTO>();
            if (category != "art-culture") return list; // l'inventario KGS contiene solo beni culturali
            try
            {
                var url = $"https://api3.geo.admin.ch/rest/services/ech/MapServer/find?layer=ch.babs.kulturgueter&searchText={Uri.EscapeDataString(cleanCity)}&searchField=gemeinde&returnGeometry=true&sr=4326";
                var response = await _httpClient.GetAsync(url);
                if (!response.IsSuccessStatusCode) return list;

                var content = await response.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(content);
                if (!doc.RootElement.TryGetProperty("results", out var resultsElem)) return list;

                foreach (var item in resultsElem.EnumerateArray())
                {
                    if (list.Count >= 8) break;

                    var featureId = item.TryGetProperty("featureId", out var fid) ? fid.GetString() ?? Guid.NewGuid().ToString() : Guid.NewGuid().ToString();
                    double? lat = null, lon = null;
                    if (item.TryGetProperty("geometry", out var geom))
                    {
                        if (geom.TryGetProperty("y", out var y)) lat = y.GetDouble();
                        if (geom.TryGetProperty("x", out var x)) lon = x.GetDouble();
                    }

                    if (item.TryGetProperty("attributes", out var attrs))
                    {
                        var label = attrs.TryGetProperty("label", out var lbl) ? lbl.GetString() ?? "" : "";
                        var address = Text(attrs, "adresse_list") ?? "";
                        if (address.Equals("Ohne Adresse", StringComparison.OrdinalIgnoreCase)) address = "";
                        var kanton = Text(attrs, "kanton") ?? "";
                        var photos = (Text(attrs, "bild_url_list") ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                            .Take(4).Select(url => new CardImage(url, Text(attrs, "fotograf"), Text(attrs, "copyright"))).ToList();
                        // Scavi archeologici senza indirizzo né foto: non c'è niente da visitare
                        if (address == "" && !photos.Any()) continue;

                        var categoryLabel = langCode switch
                        {
                            "de" => "Schweizer Kulturgut",
                            "en" => "Swiss heritage site",
                            _ => "Bene culturale svizzero"
                        };

                        if (!string.IsNullOrWhiteSpace(label))
                        {
                            list.Add(new EppoiUnifiedCardDTO
                            {
                                EntityId = $"geo-kgs-{featureId}",
                                EntityName = label,
                                BadgeText = $"{categoryLabel} ({kanton})",
                                Address = address == "" ? null : $"{address}, {cleanCity} ({kanton})",
                                ImagePath = photos.FirstOrDefault()?.Url,
                                Images = photos,
                                // Tipo di bene secondo l'inventario, che non esiste in inglese
                                Description = langCode == "en" ? null : Regex.Replace(Text(attrs, $"objektart_{langCode}_list") ?? "", @",\s*", ", "),
                                SourceName = "geo.admin.ch",
                                SourceUrl = $"https://map.geo.admin.ch/?layers=ch.babs.kulturgueter&ch.babs.kulturgueter={featureId}",
                                Latitude = lat,
                                Longitude = lon,
                                Language = langCode,
                                Municipality = cleanCity
                            });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error querying geo.admin.ch for {City}", cleanCity);
            }

            return list;
        }

        // =====================
        // WIKIPEDIA
        // =====================
        private static readonly Regex NotAPlace = new(@"\b(comune|frazione|municipality|hamlet|village|town|city|Gemeinde|Ortsteil|Ortschaft|Stadt|Dorf|station|stazione|Bahnhof|autostrada|Autobahn|motorway)\b", RegexOptions.IgnoreCase | RegexOptions.Compiled);
        private static readonly Regex ArtPlace = new(@"chies|duomo|cattedrale|basilica|abbazia|monaster|convento|santuario|palazzo|castell|rocca|torre|museo|teatro|pinacoteca|ponte|villa|church|cathedral|abbey|monastery|palace|castle|fortress|tower|museum|theatre|bridge|gallery|kirche|\bdom\b|kloster|schloss|\bburg|turm|theater|brücke|palast|kapelle|rathaus|festung|kunsthaus", RegexOptions.IgnoreCase | RegexOptions.Compiled);
        private static readonly Regex NaturePlace = new(@"\bmonte\b|montagna|\blago\b|fiume|torrente|grott[ae]|\bgola\b|cascat|riserva|\bparco\b|giardin|orto botanico|bosco|mountain|\blake\b|\briver\b|\bcave\b|gorge|waterfall|nature reserve|\bpark\b|garden|forest|\bberg\b|\bsee\b|fluss|höhle|schlucht|wasserfall|naturschutz|wald|garten", RegexOptions.IgnoreCase | RegexOptions.Compiled);

        // Vero se titolo o descrizione breve di Wikipedia dicono che il luogo appartiene alla categoria
        public static bool FitsCategory(string title, string? shortDescription, string category)
        {
            if (NotAPlace.IsMatch(shortDescription ?? "")) return false;
            var text = $"{title} {shortDescription}";
            return category switch
            {
                "art-culture" => ArtPlace.IsMatch(text),
                "nature" => NaturePlace.IsMatch(text) && !ArtPlace.IsMatch(text),
                _ => false
            };
        }

        private async Task<JsonElement?> WikiPagesAsync(string host, string query)
        {
            using var response = await _httpClient.GetAsync($"https://{host}/w/api.php?action=query&format=json&formatversion=2&{query}");
            if (!response.IsSuccessStatusCode) return null;
            var root = await response.Content.ReadFromJsonAsync<JsonElement>();
            return root.TryGetProperty("query", out var q) && q.TryGetProperty("pages", out var pages) ? pages : null;
        }

        private static string? Text(JsonElement element, params string[] path)
        {
            foreach (var key in path)
                if (element.ValueKind != JsonValueKind.Object || !element.TryGetProperty(key, out element)) return null;
            return element.ValueKind == JsonValueKind.String ? element.GetString() : null;
        }

        private async Task<List<EppoiUnifiedCardDTO>> FetchFromWikipediaAsync(CityLocationInfo cityInfo, string category, string langCode)
        {
            var list = new List<EppoiUnifiedCardDTO>();
            if (category is not ("art-culture" or "nature")) return list; // Wikipedia non ha ristoranti, alloggi o negozi
            try
            {
                var host = $"{langCode}.wikipedia.org";
                var at = FormattableString.Invariant($"{cityInfo.Latitude}|{cityInfo.Longitude}");

                // 1. Articoli entro 10 km, dal più vicino, tenendo solo quelli della categoria
                var nearby = await WikiPagesAsync(host, $"generator=geosearch&ggscoord={at}&ggsradius=10000&ggslimit=50&prop=description");
                if (nearby == null) return list;
                var ids = nearby.Value.EnumerateArray()
                    .Where(p => FitsCategory(Text(p, "title") ?? "", Text(p, "description"), category))
                    .OrderBy(p => p.TryGetProperty("index", out var i) ? i.GetInt32() : 0)
                    .Take(12).Select(p => p.GetProperty("pageid").GetInt64()).ToList();
                if (!ids.Any()) return list;

                // 2. Testo introduttivo, coordinate, foto
                var pages = await WikiPagesAsync(host, $"pageids={string.Join("|", ids)}&prop=description|extracts|coordinates|pageimages|images|info&inprop=url&exintro=1&explaintext=1&exlimit=20&colimit=50&piprop=name&pilimit=50&imlimit=500");
                if (pages == null) return list;

                var files = new Dictionary<long, List<string>>();
                foreach (var page in pages.Value.EnumerateArray())
                {
                    // Foto principale, poi quelle che nel nome citano il luogo: le altre (mappe, stemmi, ritratti) non servono
                    var words = NameWords(Text(page, "title"), cityInfo.Name);
                    var names = page.TryGetProperty("images", out var images)
                        ? images.EnumerateArray().Select(i => Regex.Replace(Text(i, "title") ?? "", "^[^:]+:", "")).Where(n => words.Any(w => n.Contains(w, StringComparison.OrdinalIgnoreCase)))
                        : Enumerable.Empty<string>();
                    files[page.GetProperty("pageid").GetInt64()] = names.Prepend(Text(page, "pageimage")?.Replace('_', ' ') ?? "")
                        .Where(n => Regex.IsMatch(n, @"\.jpe?g$", RegexOptions.IgnoreCase)).Distinct().Take(4).ToList();
                }

                // 3. Autore e licenza di ogni foto
                var credits = new Dictionary<string, CardImage>();
                var wanted = files.Values.SelectMany(f => f).Distinct().ToList();
                if (wanted.Any())
                {
                    var titles = Uri.EscapeDataString(string.Join("|", wanted.Select(f => "File:" + f)));
                    var info = await WikiPagesAsync("commons.wikimedia.org", $"titles={titles}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&iiextmetadatafilter=Artist|LicenseShortName");
                    foreach (var file in info?.EnumerateArray() ?? default)
                    {
                        if (!file.TryGetProperty("imageinfo", out var ii)) continue;
                        var data = ii[0];
                        var url = Text(data, "thumburl");
                        if (url == null) continue;
                        var author = Regex.Replace(Text(data, "extmetadata", "Artist", "value") ?? "", "<.*?>", "").Trim();
                        credits[(Text(file, "title") ?? "").Replace("File:", "")] = new CardImage(url.Split('?')[0],
                            System.Net.WebUtility.HtmlDecode(author), Text(data, "extmetadata", "LicenseShortName", "value"), Text(data, "descriptionurl"));
                    }
                }

                foreach (var page in pages.Value.EnumerateArray().OrderBy(p => ids.IndexOf(p.GetProperty("pageid").GetInt64())))
                {
                    var extract = Text(page, "extract")?.Trim();
                    if (string.IsNullOrEmpty(extract)) continue;
                    var id = page.GetProperty("pageid").GetInt64();
                    var photos = files[id].Select(f => credits.GetValueOrDefault(f)).OfType<CardImage>().ToList();
                    var point = page.TryGetProperty("coordinates", out var c) && c.GetArrayLength() > 0 ? c[0] : (JsonElement?)null;
                    var badge = Text(page, "description");

                    list.Add(new EppoiUnifiedCardDTO
                    {
                        EntityId = $"wiki-{langCode}-{id}",
                        EntityName = Regex.Replace(Text(page, "title") ?? "", @"\s*\([^)]*\)$", ""), // "Duomo (Urbino)" → "Duomo"
                        BadgeText = string.IsNullOrWhiteSpace(badge) ? null : char.ToUpper(badge[0]) + badge[1..],
                        ImagePath = photos.FirstOrDefault()?.Url,
                        Images = photos,
                        Description = extract,
                        SourceName = "Wikipedia",
                        SourceUrl = Text(page, "fullurl"),
                        Latitude = point?.GetProperty("lat").GetDouble(),
                        Longitude = point?.GetProperty("lon").GetDouble(),
                        Language = langCode,
                        Municipality = cityInfo.Name
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Wikipedia search failed for {City}", cityInfo.Name);
            }

            return list;
        }

        // Sceglie il testo nella lingua richiesta; lingue non previste ricadono sull'inglese.
        private static string Tr(string langCode, string it, string en, string de) =>
            langCode switch { "it" => it, "de" => de, _ => en };

        // =====================
        // SAVE CARDS TO LOCAL SQLITE DB
        // =====================
        private async Task SaveCardsToDbAsync(List<EppoiUnifiedCardDTO> cards, string cleanCity, string category, string langCode)
        {
            try
            {
                int savedCount = 0;
                foreach (var c in cards)
                {
                    var entityId = c.EntityId ?? Guid.NewGuid().ToString();

                    var existing = await _db.CardItemDetails.FirstOrDefaultAsync(x =>
                        x.EntityId == entityId &&
                        x.Language == langCode &&
                        x.Municipality == cleanCity);

                    if (existing != null)
                    {
                        var payload = JsonSerializer.Serialize(c);
                        if (existing.JsonPayload != payload)
                        {
                            existing.Title = c.EntityName ?? existing.Title;
                            existing.Description = c.Description ?? c.BadgeText;
                            existing.Address = c.Address ?? existing.Address;
                            existing.PrimaryImage = c.ImagePath ?? existing.PrimaryImage;
                            existing.JsonPayload = payload;
                            savedCount++;
                        }
                    }
                    else
                    {
                        var detail = new CardItemDetail
                        {
                            EntityId = entityId,
                            Category = category,
                            Language = langCode,
                            Municipality = cleanCity,
                            Title = c.EntityName,
                            Description = c.Description ?? c.BadgeText,
                            Address = c.Address,
                            PrimaryImage = c.ImagePath,
                            Latitude = c.Latitude,
                            Longitude = c.Longitude,
                            JsonPayload = JsonSerializer.Serialize(c),
                            CreatedAt = DateTime.UtcNow
                        };

                        _db.CardItemDetails.Add(detail);
                        savedCount++;
                    }
                }

                if (savedCount > 0)
                {
                    await _db.SaveChangesAsync();
                    _logger.LogInformation($"Saved {savedCount} Swiss POI details into SQLite for {cleanCity}/{category}.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error caching cards to DB for {City}/{Category}", cleanCity, category);
            }
        }

        // =====================
        // BATCH CARDS (AppStartupService)
        // =====================
        public async Task<IEnumerable<EppoiUnifiedCardDTO>> GetCardsAsync(string[] municipalities, string[] languages, string[] endpoints)
        {
            var all = new List<EppoiUnifiedCardDTO>();

            foreach (var m in municipalities)
            {
                foreach (var lang in languages)
                {
                    foreach (var ep in endpoints)
                    {
                        try
                        {
                            var cards = await GetCategoryCardsAsync(ep, m, lang);
                            all.AddRange(cards);
                        }
                        catch (Exception ex)
                        {
                            _logger.LogWarning(ex, "Batch fetch failed for {M}/{Ep}/{Lang}", m, ep, lang);
                        }
                    }
                }
            }

            return all;
        }

        // =====================
        // MAP MARKERS FOR MUNICIPALITY
        // =====================
        public async Task<object?> GetMapAsync(string municipality, string language = "it")
        {
            var langCode = LangCode(language);
            var cleanCity = CleanMunicipality(municipality);
            var cityInfo = ResolveCity(cleanCity);

            try
            {
                var cached = await _db.CardItemDetails.Where(c => c.Municipality == cleanCity).ToListAsync();
                if (!cached.Any())
                {
                    await GetCategoryCardsAsync("artculture", cleanCity, langCode);
                    cached = await _db.CardItemDetails.Where(c => c.Municipality == cleanCity).ToListAsync();
                }

                var markers = LocalPlaces.For(cityInfo.Name, langCode).Select(x => x.Card)
                    .Concat(cached.Where(c => c.Language == langCode).Select(c => FromPayload(c.JsonPayload)).OfType<EppoiUnifiedCardDTO>())
                    .Where(c => c.Latitude.HasValue && c.Longitude.HasValue)
                    .DistinctBy(c => c.EntityId)
                    .ToList();

                return new
                {
                    centerLatitude = cityInfo.Latitude,
                    centerLongitude = cityInfo.Longitude,
                    zoom = 13,
                    municipality = cityInfo.Name,
                    canton = cityInfo.ProvinceOrCanton,
                    markers
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting map for {City}", cleanCity);
                return new
                {
                    centerLatitude = cityInfo.Latitude,
                    centerLongitude = cityInfo.Longitude,
                    zoom = 13,
                    markers = Array.Empty<object>()
                };
            }
        }

        // =====================
        // DETAILS
        // =====================
        public async Task<object?> GetCardDetailAsync(string id, string language)
        {
            var cleanId = id?.Trim() ?? "";
            var langCode = LangCode(language);

            if (LocalPlaces.Find(cleanId, langCode) is { } local) return local;

            var row = await _db.CardItemDetails.FirstOrDefaultAsync(x => x.EntityId == cleanId && x.Language == langCode)
                ?? await _db.CardItemDetails.FirstOrDefaultAsync(x => x.EntityId == cleanId);
            return FromPayload(row?.JsonPayload);
        }

        public async Task<object> GetEatAndDrinkDetailAsync(string id, string language)
        {
            var detail = await GetCardDetailAsync(id, language);
            return detail ?? new { message = "POI not found", id };
        }

        public Task<object> GetPointsOfInterestAsync(string city)
        {
            var info = ResolveCity(city);
            return Task.FromResult<object>(new { municipality = info.Name, canton = info.ProvinceOrCanton, latitude = info.Latitude, longitude = info.Longitude });
        }

        public Task<object> SearchExperiencesAsync(SwaggerEppoiRequest request)
        {
            return Task.FromResult<object>(new { message = "Swiss search experiences", request });
        }
    }
}
