using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;

namespace CallForPapers.Api.Services;

/// <summary>
/// The public event list rules. Pure LINQ, so the same code runs against the database
/// and against in-memory lists in tests.
/// </summary>
public static class EventFilters
{
    public static IQueryable<Event> Apply(IQueryable<Event> events, EventQuery query, DateOnly today)
    {
        var q = events.Where(e => e.Status == EventStatus.Published);

        if (!query.IncludePast)
            q = q.Where(e => (e.EndDate ?? e.StartDate) >= today);

        if (!string.IsNullOrWhiteSpace(query.Q))
        {
            var term = query.Q.Trim().ToLower();
            q = q.Where(e =>
                e.Title.ToLower().Contains(term) ||
                (e.Summary != null && e.Summary.ToLower().Contains(term)) ||
                e.Organiser.Name.ToLower().Contains(term));
        }

        if (query.Family is { } family)
            q = q.Where(e => e.EventType.Family == family);

        if (!string.IsNullOrWhiteSpace(query.Type))
            q = q.Where(e => e.EventType.Slug == query.Type);

        if (!string.IsNullOrWhiteSpace(query.Field))
            q = q.Where(e => e.EventFields.Any(ef => ef.Field.Slug == query.Field));

        if (!string.IsNullOrWhiteSpace(query.Organiser))
            q = q.Where(e => e.Organiser.Slug == query.Organiser);

        if (!string.IsNullOrWhiteSpace(query.City))
        {
            var city = query.City.Trim().ToLower();
            q = q.Where(e => e.City != null && e.City.ToLower() == city);
        }

        if (query.Mode is { } mode)
            q = q.Where(e => e.Mode == mode);

        if (query.Year is { } year)
            q = q.Where(e => e.StartDate.Year == year);

        if (query.Month is { } month)
            q = q.Where(e => e.StartDate.Month == month);

        if (query.OpenOnly)
            q = q.Where(e => e.SubmissionDeadline != null && e.SubmissionDeadline >= today);

        return q;
    }

    /// <summary>
    /// deadline: open deadlines soonest first, then events without one, then closed ones.
    /// date: by start date. newest: recently added first.
    /// </summary>
    public static IQueryable<Event> Sort(IQueryable<Event> events, string? sort, DateOnly today) =>
        (sort ?? "deadline").ToLowerInvariant() switch
        {
            "date" => events.OrderByDescending(e => e.IsFeatured).ThenBy(e => e.StartDate).ThenBy(e => e.Title),
            "newest" => events.OrderByDescending(e => e.CreatedAt).ThenBy(e => e.Title),
            _ => events
                .OrderByDescending(e => e.IsFeatured)
                .ThenBy(e => e.SubmissionDeadline == null ? 1 : e.SubmissionDeadline < today ? 2 : 0)
                .ThenBy(e => e.SubmissionDeadline)
                .ThenBy(e => e.StartDate)
                .ThenBy(e => e.Title),
        };
}
