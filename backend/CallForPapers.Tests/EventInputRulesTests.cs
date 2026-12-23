using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;

namespace CallForPapers.Tests;

public class EventInputRulesTests
{
    private static readonly string[] Types = ["conference", "meetup"];
    private static readonly string[] Fields = ["computing", "engineering"];

    private static EventInput Valid() => new()
    {
        Title = "Test Conference",
        EventTypeSlug = "conference",
        FieldSlugs = ["computing"],
        OrganiserName = "Test University",
        Mode = EventMode.InPerson,
        City = "Colombo",
        StartDate = new DateOnly(2027, 3, 10),
        EndDate = new DateOnly(2027, 3, 11),
        SubmissionDeadline = new DateOnly(2027, 1, 15),
        NotificationDate = new DateOnly(2027, 2, 1),
        CameraReadyDate = new DateOnly(2027, 2, 15),
        OfficialUrl = "https://example.com",
    };

    private static Dictionary<string, string[]> Check(EventInput input) => EventInputRules.Validate(input, Types, Fields);

    [Fact]
    public void Valid_input_has_no_errors()
    {
        Assert.Empty(Check(Valid()));
    }

    [Fact]
    public void End_before_start_is_rejected()
    {
        var input = Valid();
        input.EndDate = new DateOnly(2027, 3, 9);
        Assert.Contains(nameof(EventInput.EndDate), Check(input).Keys);
    }

    [Fact]
    public void Deadline_after_the_event_is_rejected()
    {
        var input = Valid();
        input.SubmissionDeadline = new DateOnly(2027, 3, 20);
        Assert.Contains(nameof(EventInput.SubmissionDeadline), Check(input).Keys);
    }

    [Fact]
    public void Notification_before_deadline_is_rejected()
    {
        var input = Valid();
        input.NotificationDate = new DateOnly(2027, 1, 1);
        Assert.Contains(nameof(EventInput.NotificationDate), Check(input).Keys);
    }

    [Fact]
    public void Unknown_type_and_field_are_rejected()
    {
        var input = Valid();
        input.EventTypeSlug = "party";
        input.FieldSlugs = ["computing", "astrology"];
        var errors = Check(input);
        Assert.Contains(nameof(EventInput.EventTypeSlug), errors.Keys);
        Assert.Contains(nameof(EventInput.FieldSlugs), errors.Keys);
    }

    [Fact]
    public void City_is_required_unless_online()
    {
        var input = Valid();
        input.City = null;
        Assert.Contains(nameof(EventInput.City), Check(input).Keys);

        input.Mode = EventMode.Online;
        Assert.DoesNotContain(nameof(EventInput.City), Check(input).Keys);
    }

    [Fact]
    public void Normalize_trims_and_nulls_empty_text()
    {
        var input = Valid();
        input.Title = "  Spaced Title  ";
        input.Venue = "   ";
        EventInputRules.Normalize(input);
        Assert.Equal("Spaced Title", input.Title);
        Assert.Null(input.Venue);
    }
}
