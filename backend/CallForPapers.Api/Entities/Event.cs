namespace CallForPapers.Api.Entities;

public class Event
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Title { get; set; }

    /// <summary>Short description written in our own words (never copied).</summary>
    public string? Summary { get; set; }

    public int EventTypeId { get; set; }
    public EventType EventType { get; set; } = null!;

    public int OrganiserId { get; set; }
    public Organiser Organiser { get; set; } = null!;

    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public DateOnly? SubmissionDeadline { get; set; }
    public DateOnly? NotificationDate { get; set; }
    public DateOnly? CameraReadyDate { get; set; }

    public EventMode Mode { get; set; } = EventMode.InPerson;
    public string? City { get; set; }
    public string? Venue { get; set; }
    public string? Fee { get; set; }
    public string? Publisher { get; set; }
    public required string OfficialUrl { get; set; }

    public EventStatus Status { get; set; } = EventStatus.Draft;
    public bool IsVerified { get; set; }
    public DateTimeOffset? VerifiedAt { get; set; }

    /// <summary>Reserved for paid featured listings later; always false in version 1.</summary>
    public bool IsFeatured { get; set; }

    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public List<EventField> EventFields { get; set; } = [];

    /// <summary>The last day of the event (single-day events have no end date).</summary>
    public DateOnly LastDay => EndDate ?? StartDate;
}
