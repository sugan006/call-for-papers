using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;

namespace CallForPapers.Tests;

public class EventFiltersTests
{
    private static readonly DateOnly Today = new(2027, 1, 10);

    private static readonly EventType Conference = new() { Id = 1, Slug = "conference", Name = "Conference", Family = EventFamily.Research };
    private static readonly EventType Meetup = new() { Id = 2, Slug = "meetup", Name = "Meetup", Family = EventFamily.Tech };
    private static readonly Field Computing = new() { Id = 1, Slug = "computing", Name = "Computing and IT" };
    private static readonly Field Health = new() { Id = 2, Slug = "medicine-health", Name = "Medicine and health" };
    private static readonly Organiser Uni = new() { Id = 1, Slug = "uni-a", Name = "University A" };
    private static readonly Organiser Club = new() { Id = 2, Slug = "club-b", Name = "Dev Club B" };

    private static Event Make(string slug, EventType type, Organiser org, DateOnly start, DateOnly? deadline,
        Field[] fields, string? city = null, EventStatus status = EventStatus.Published, DateOnly? end = null) => new()
    {
        Slug = slug,
        Title = slug,
        EventType = type,
        Organiser = org,
        StartDate = start,
        EndDate = end,
        SubmissionDeadline = deadline,
        City = city,
        Status = status,
        OfficialUrl = "https://example.com",
        EventFields = fields.Select(f => new EventField { Field = f }).ToList(),
    };

    private static List<Event> Sample() =>
    [
        Make("open-conf", Conference, Uni, Today.AddDays(60), Today.AddDays(20), [Computing], "Colombo"),
        Make("soon-conf", Conference, Uni, Today.AddDays(40), Today.AddDays(3), [Health], "Kandy"),
        Make("closed-conf", Conference, Uni, Today.AddDays(30), Today.AddDays(-2), [Computing], "Colombo"),
        Make("meetup", Meetup, Club, Today.AddDays(5), null, [Computing], "Jaffna"),
        Make("past-conf", Conference, Uni, Today.AddDays(-30), Today.AddDays(-60), [Computing], "Colombo"),
        Make("draft-conf", Conference, Uni, Today.AddDays(50), Today.AddDays(25), [Computing], "Colombo", EventStatus.Draft),
        Make("running-now", Conference, Uni, Today.AddDays(-1), null, [Health], "Galle", end: Today.AddDays(1)),
    ];

    private static List<string> Run(EventQuery query) =>
        EventFilters.Sort(EventFilters.Apply(Sample().AsQueryable(), query, Today), query.Sort, Today)
            .Select(e => e.Slug).ToList();

    [Fact]
    public void Default_hides_drafts_and_past_events()
    {
        var result = Run(new EventQuery());
        Assert.DoesNotContain("draft-conf", result);
        Assert.DoesNotContain("past-conf", result);
        Assert.Contains("running-now", result);
        Assert.Equal(5, result.Count);
    }

    [Fact]
    public void Include_past_shows_ended_events()
    {
        Assert.Contains("past-conf", Run(new EventQuery { IncludePast = true }));
    }

    [Fact]
    public void Open_only_keeps_events_still_accepting_submissions()
    {
        Assert.Equal(new[] { "soon-conf", "open-conf" }, Run(new EventQuery { OpenOnly = true }));
    }

    [Fact]
    public void Filters_by_family_field_and_city()
    {
        Assert.Equal(new[] { "meetup" }, Run(new EventQuery { Family = EventFamily.Tech }));
        Assert.Equal(new[] { "soon-conf", "running-now" }, Run(new EventQuery { Field = "medicine-health" }));
        Assert.Equal(new[] { "open-conf", "closed-conf" }, Run(new EventQuery { City = "colombo" }));
    }

    [Fact]
    public void Search_matches_title_and_organiser_case_insensitively()
    {
        Assert.Equal(new[] { "meetup" }, Run(new EventQuery { Q = "DEV CLUB" }));
    }

    [Fact]
    public void Deadline_sort_puts_open_first_then_none_then_closed()
    {
        var result = Run(new EventQuery());
        Assert.Equal(new[] { "soon-conf", "open-conf", "running-now", "meetup", "closed-conf" }, result);
    }

    [Fact]
    public void Date_sort_orders_by_start_date()
    {
        var result = Run(new EventQuery { Sort = "date" });
        Assert.Equal(new[] { "running-now", "meetup", "closed-conf", "soon-conf", "open-conf" }, result);
    }
}
