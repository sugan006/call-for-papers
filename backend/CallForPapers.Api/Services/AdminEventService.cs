using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Services;

/// <summary>Creates and updates events from admin input, including organiser matching and slugs.</summary>
public class AdminEventService(AppDbContext db)
{
    public async Task<Dictionary<string, string[]>> ValidateAsync(EventInput input, CancellationToken ct)
    {
        EventInputRules.Normalize(input);
        var typeSlugs = await db.EventTypes.Select(t => t.Slug).ToListAsync(ct);
        var fieldSlugs = await db.Fields.Select(f => f.Slug).ToListAsync(ct);
        return EventInputRules.Validate(input, typeSlugs, fieldSlugs);
    }

    public async Task<Event> CreateAsync(AdminEventInput input, CancellationToken ct)
    {
        var slug = await Slugs.UniqueAsync(Slugs.From(input.Title), s => db.Events.AnyAsync(e => e.Slug == s, ct));
        var ev = new Event { Slug = slug, Title = input.Title, OfficialUrl = input.OfficialUrl };
        db.Events.Add(ev);
        await ApplyAsync(ev, input, ct);
        await db.SaveChangesAsync(ct);
        return ev;
    }

    public async Task<Event?> UpdateAsync(int id, AdminEventInput input, CancellationToken ct)
    {
        var ev = await db.Events.Include(e => e.EventFields).FirstOrDefaultAsync(e => e.Id == id, ct);
        if (ev is null) return null;
        await ApplyAsync(ev, input, ct);
        await db.SaveChangesAsync(ct);
        return ev;
    }

    private async Task ApplyAsync(Event ev, AdminEventInput input, CancellationToken ct)
    {
        ev.Title = input.Title;
        ev.Summary = input.Summary;
        ev.EventType = await db.EventTypes.SingleAsync(t => t.Slug == input.EventTypeSlug, ct);
        ev.Organiser = await ResolveOrganiserAsync(input, ct);
        ev.StartDate = input.StartDate;
        ev.EndDate = input.EndDate;
        ev.SubmissionDeadline = input.SubmissionDeadline;
        ev.NotificationDate = input.NotificationDate;
        ev.CameraReadyDate = input.CameraReadyDate;
        ev.Mode = input.Mode;
        ev.City = input.City;
        ev.Venue = input.Venue;
        ev.Fee = input.Fee;
        ev.Publisher = input.Publisher;
        ev.OfficialUrl = input.OfficialUrl;
        ev.Status = input.Status;

        if (input.IsVerified && !ev.IsVerified) ev.VerifiedAt = DateTimeOffset.UtcNow;
        if (!input.IsVerified) ev.VerifiedAt = null;
        ev.IsVerified = input.IsVerified;

        var fields = await db.Fields.Where(f => input.FieldSlugs.Contains(f.Slug)).ToListAsync(ct);
        ev.EventFields.RemoveAll(ef => fields.All(f => f.Id != ef.FieldId));
        foreach (var field in fields.Where(f => ev.EventFields.All(ef => ef.FieldId != f.Id)))
            ev.EventFields.Add(new EventField { Field = field });
    }

    /// <summary>An explicit organiser slug wins; otherwise match by name; otherwise create a new organiser.</summary>
    private async Task<Organiser> ResolveOrganiserAsync(AdminEventInput input, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(input.OrganiserSlug))
        {
            var bySlug = await db.Organisers.FirstOrDefaultAsync(o => o.Slug == input.OrganiserSlug, ct);
            if (bySlug is not null) return bySlug;
        }

        var name = input.OrganiserName.ToLower();
        var byName = await db.Organisers.FirstOrDefaultAsync(o => o.Name.ToLower() == name, ct);
        if (byName is not null)
        {
            byName.WebsiteUrl ??= input.OrganiserWebsite;
            return byName;
        }

        var slug = await Slugs.UniqueAsync(Slugs.From(input.OrganiserName), s => db.Organisers.AnyAsync(o => o.Slug == s, ct));
        var organiser = new Organiser
        {
            Slug = slug,
            Name = input.OrganiserName,
            Kind = input.OrganiserKind ?? OrganiserKind.University,
            City = input.City,
            WebsiteUrl = input.OrganiserWebsite,
        };
        db.Organisers.Add(organiser);
        return organiser;
    }

    public static EventInput ToInput(Event e) => new()
    {
        Title = e.Title,
        Summary = e.Summary,
        EventTypeSlug = e.EventType.Slug,
        FieldSlugs = e.EventFields.Select(f => f.Field.Slug).ToList(),
        OrganiserName = e.Organiser.Name,
        OrganiserWebsite = e.Organiser.WebsiteUrl,
        OrganiserKind = e.Organiser.Kind,
        Mode = e.Mode,
        City = e.City,
        Venue = e.Venue,
        StartDate = e.StartDate,
        EndDate = e.EndDate,
        SubmissionDeadline = e.SubmissionDeadline,
        NotificationDate = e.NotificationDate,
        CameraReadyDate = e.CameraReadyDate,
        Fee = e.Fee,
        Publisher = e.Publisher,
        OfficialUrl = e.OfficialUrl,
    };
}
