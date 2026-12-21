using System.Text.Json.Serialization;
using CallForPapers.Api.Data;
using CallForPapers.Api.Services;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddSingleton(TimeProvider.System);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException(
        "Connection string 'Default' is missing. Set it with: dotnet user-secrets set \"ConnectionStrings:Default\" \"<neon connection string>\"");
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connectionString));

var corsOrigins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:3000"];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(corsOrigins).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseCors();
app.MapControllers();

// Apply migrations and seed reference data on start (small app, single instance).
if (app.Configuration.GetValue("Database:MigrateOnStartup", true))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    await SeedData.EnsureReferenceDataAsync(db);

    if (app.Environment.IsDevelopment())
        await DevSampleData.EnsureAsync(db, SriLankaTime.Today(app.Services.GetRequiredService<TimeProvider>()));
}

app.Run();

// Lets integration tests reference the app.
public partial class Program;
