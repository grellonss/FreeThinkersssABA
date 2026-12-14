using CulturalGuideBACKEND.Data;
using CulturalGuideBACKEND.Models;
using CulturalGuideBACKEND.Services.Email;
using CulturalGuideBACKEND.Services.SwaggerEppoiService;
using CulturalGuideBACKEND.Services;
using CulturalGuideBACKEND.Hubs;
using Microsoft.EntityFrameworkCore;
using System.Reflection;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Identity;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ---------------------------
// 1) SERVICES (valid here)
// ---------------------------
builder.Services.AddControllers();

builder.Services.AddOpenApi();

// Db
builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection") ??
                      "Data Source=app.db");
    options.ConfigureWarnings(w => w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.PendingModelChangesWarning));
});

// Password hasher scope
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactDev", policy =>
    {
        policy.SetIsOriginAllowed(_ => true) // allows localhost, 127.0.0.1, LAN IP during development
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials(); // important for cookies
    });
});

// JWT Auth Service
var jwtSection = builder.Configuration.GetSection("Jwt");
var key = jwtSection.GetValue<string>("Key")!;
var issuer = jwtSection.GetValue<string>("Issuer")!;
var audience = jwtSection.GetValue<string>("Audience")!;

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = issuer,
            ValidateAudience = true,
            ValidAudience = audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            ValidateLifetime = true,
        };
    });

// Email service
builder.Services.AddScoped<IEmailService, EmailService>();

// App Startup Service (testing purpose only)
builder.Services.AddHostedService<AppStartupService>();

// Required for IHttpClientFactory
builder.Services.ConfigureHttpClientDefaults(b =>
{
    b.ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler
    {
        ServerCertificateCustomValidationCallback = HttpClientHandler.DangerousAcceptAnyServerCertificateValidator
    });
});

// Named Eppoi API client
builder.Services.AddHttpClient("EppoiClient", client =>
{
    var baseUrl = builder.Configuration["SwaggerEppoiApi:BaseUrl"] ?? "https://api3.geo.admin.ch";
    client.BaseAddress = new Uri(baseUrl);
});


// Register the service
builder.Services.AddScoped<ISwaggerEppoiApiService, SwaggerEppoiApiService>();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddSwaggerGen(options =>
{
    var xmlFilename = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFilename));
});

// Gemini Service
builder.Services.AddScoped<IGeminiService, GeminiService>();
builder.Services.AddScoped<IChatContextService, ChatContextService>();



// Fluent Email
//builder.Services.AddFluentEmail("no-reply@yourapp.com")
//    .AddSmtpSender("smtp.server.com", 587, "smtp-user", "smtp-password");


// ------------------------------------------------------
// 2) BUILD (after this point, no more AddServices!)
// ------------------------------------------------------
var app = builder.Build();

// ---------------------------
// After var app = builder.Build(); -> ROUTES for Hubs
// ---------------------------
//app.MapHub<ChatHub>("/chathub");

// ---------------------------
// 3) MIDDLEWARE
// ---------------------------
//app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseCors("AllowReactDev"); // must come BEFORE Authentication/Authorization

app.UseAuthentication();
app.UseAuthorization(); // prevent No 'Access-Control-Allow-Origin' header is present error in client

// Enable Swagger UI in Development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}


app.MapControllers();

// ---------------------------
// 4) DB Seed (allowed here)
// ---------------------------
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
	db.Database.Migrate();

    try { db.Database.ExecuteSqlRaw("ALTER TABLE ProfileVector ADD COLUMN Country TEXT;"); } catch {}
    try { db.Database.ExecuteSqlRaw("ALTER TABLE ProfileVector ADD COLUMN FirstName TEXT;"); } catch {}
    try { db.Database.ExecuteSqlRaw("ALTER TABLE ProfileVector ADD COLUMN LastName TEXT;"); } catch {}

    // shortcut: tabella creata a mano come le colonne sopra, non con una migration EF; aggiungere una migration quando si sistemano le altre
    db.Database.ExecuteSqlRaw(@"CREATE TABLE IF NOT EXISTS Announcements (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        City TEXT NOT NULL,
        Title TEXT NOT NULL,
        Body TEXT NOT NULL,
        Link TEXT NULL,
        AuthorEmail TEXT NOT NULL,
        CreatedAt TEXT NOT NULL);");

    // Cache delle versioni precedenti: schede senza fonte, in parte inventate o con foto prese a caso
    db.Database.ExecuteSqlRaw("DELETE FROM CardItemDetails WHERE JsonPayload NOT LIKE '%\"SourceUrl\":\"http%';");

    if (!db.Users.Any())
    {
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();

        var u = new User
        {
            Email = "test@example.com",
            Name = "Test User",
            EmailVerified = true
        };

        u.PasswordHash = hasher.HashPassword(u, "Password123");
        db.Users.Add(u);
        db.SaveChanges();
    }

    // Solo in sviluppo: un referente universitario di prova per pubblicare annunci (vedi "Referees" in appsettings.Development.json)
    if (app.Environment.IsDevelopment() && !db.Users.Any(x => x.Email == "referee@example.com"))
    {
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();
        var referee = new User { Email = "referee@example.com", Name = "University Referee", EmailVerified = true };
        referee.PasswordHash = hasher.HashPassword(referee, "Password123");
        db.Users.Add(referee);
        db.SaveChanges();
    }

    // Solo in sviluppo: un annuncio di esempio per la demo
    if (app.Environment.IsDevelopment() && !db.Announcements.Any(a => a.City == "camerino"))
    {
        db.Announcements.Add(new Announcement
        {
            City = "camerino",
            Title = "Welcome week: meet the International Office",
            Body = "Mon 10:00, Aula Magna",
            Link = "https://www.unicam.it",
            AuthorEmail = "referee@example.com",
            CreatedAt = DateTime.UtcNow
        });
        db.SaveChanges();
    }
}

app.Run();
