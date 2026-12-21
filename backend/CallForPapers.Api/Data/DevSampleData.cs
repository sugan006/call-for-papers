using CallForPapers.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Data;

/// <summary>
/// Clearly fake events for local development only, so the UI has something to show.
/// Dates are relative to today so the deadline countdowns cover every state.
/// </summary>
public static class DevSampleData
{
    public static async Task EnsureAsync(AppDbContext db, DateOnly today, CancellationToken ct = default)
    {
        if (await db.Events.AnyAsync(ct)) return;

        var types = await db.EventTypes.ToDictionaryAsync(t => t.Slug, ct);
        var fields = await db.Fields.ToDictionaryAsync(f => f.Slug, ct);

        var uni = new Organiser { Slug = "sample-university", Name = "Sample University (demo)", Kind = OrganiserKind.University, City = "Colombo", WebsiteUrl = "https://example.com" };
        var institute = new Organiser { Slug = "sample-research-institute", Name = "Sample Research Institute (demo)", Kind = OrganiserKind.Institute, City = "Kandy", WebsiteUrl = "https://example.com" };
        var community = new Organiser { Slug = "sample-dev-community", Name = "Sample Developer Community (demo)", Kind = OrganiserKind.Community, City = "Jaffna", WebsiteUrl = "https://example.com" };
        db.Organisers.AddRange(uni, institute, community);

        Event Make(string slug, string title, string type, Organiser org, int startIn, int? lengthDays, int? deadlineIn,
            EventMode mode, string? city, string[] fieldSlugs, string? publisher = null, bool verified = false) => new()
        {
            Slug = slug,
            Title = title,
            Summary = "Demo data for local development. This event does not exist.",
            EventType = types[type],
            Organiser = org,
            StartDate = today.AddDays(startIn),
            EndDate = lengthDays is null ? null : today.AddDays(startIn + lengthDays.Value),
            SubmissionDeadline = deadlineIn is null ? null : today.AddDays(deadlineIn.Value),
            Mode = mode,
            City = city,
            Publisher = publisher,
            OfficialUrl = "https://example.com",
            Status = EventStatus.Published,
            IsVerified = verified,
            EventFields = fieldSlugs.Select(s => new EventField { Field = fields[s] }).ToList(),
        };

        db.Events.AddRange(
            Make("demo-computing-conference", "Demo International Conference on Computing", "conference", uni, 60, 1, 5, EventMode.Hybrid, "Colombo", ["computing", "engineering"], "IEEE", true),
            Make("demo-health-symposium", "Demo Health Sciences Symposium", "symposium", institute, 45, null, 20, EventMode.InPerson, "Kandy", ["medicine-health"]),
            Make("demo-agri-research-session", "Demo Agriculture Research Session", "research-session", institute, 90, 1, 40, EventMode.InPerson, "Kandy", ["agriculture-food", "natural-sciences"], verified: true),
            Make("demo-management-conference", "Demo Management and Business Conference", "conference", uni, 30, 1, -3, EventMode.Online, null, ["management-business"], "Springer"),
            Make("demo-dotnet-meetup", "Demo .NET Developer Meetup", "meetup", community, 10, null, null, EventMode.InPerson, "Jaffna", ["computing"]),
            Make("demo-ai-hackathon", "Demo AI Hackathon", "hackathon", community, 25, 1, 12, EventMode.Hybrid, "Jaffna", ["computing", "multidisciplinary"])
        );

        await db.SaveChangesAsync(ct);
    }
}
