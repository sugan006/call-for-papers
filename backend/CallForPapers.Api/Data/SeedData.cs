using CallForPapers.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Data;

/// <summary>Reference data every environment needs: event types and fields.</summary>
public static class SeedData
{
    public static readonly (string Slug, string Name, EventFamily Family)[] EventTypes =
    [
        ("conference", "Conference", EventFamily.Research),
        ("symposium", "Symposium", EventFamily.Research),
        ("research-session", "Research session", EventFamily.Research),
        ("workshop", "Workshop", EventFamily.Research),
        ("doctoral-colloquium", "Doctoral colloquium", EventFamily.Research),
        ("journal-call", "Journal special issue call", EventFamily.Research),
        ("meetup", "Meetup", EventFamily.Tech),
        ("hackathon", "Hackathon", EventFamily.Tech),
        ("tech-talk", "Tech talk", EventFamily.Tech),
        ("bootcamp", "Bootcamp", EventFamily.Tech),
        ("developer-conference", "Developer conference", EventFamily.Tech),
        ("webinar", "Webinar", EventFamily.Tech),
    ];

    public static readonly (string Slug, string Name)[] Fields =
    [
        ("computing", "Computing and IT"),
        ("engineering", "Engineering"),
        ("medicine-health", "Medicine and health"),
        ("agriculture-food", "Agriculture and food"),
        ("natural-sciences", "Natural sciences"),
        ("management-business", "Management and business"),
        ("social-sciences-humanities", "Social sciences and humanities"),
        ("education", "Education"),
        ("law", "Law"),
        ("architecture-design", "Architecture and design"),
        ("multidisciplinary", "Multidisciplinary"),
    ];

    /// <summary>Adds any missing event types and fields. Safe to run on every start.</summary>
    public static async Task EnsureReferenceDataAsync(AppDbContext db, CancellationToken ct = default)
    {
        var typeSlugs = await db.EventTypes.Select(t => t.Slug).ToListAsync(ct);
        foreach (var (slug, name, family) in EventTypes.Where(t => !typeSlugs.Contains(t.Slug)))
            db.EventTypes.Add(new EventType { Slug = slug, Name = name, Family = family });

        var fieldSlugs = await db.Fields.Select(f => f.Slug).ToListAsync(ct);
        foreach (var (slug, name) in Fields.Where(f => !fieldSlugs.Contains(f.Slug)))
            db.Fields.Add(new Field { Slug = slug, Name = name });

        await db.SaveChangesAsync(ct);
    }
}
