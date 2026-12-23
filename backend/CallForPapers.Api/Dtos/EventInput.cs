using System.ComponentModel.DataAnnotations;
using CallForPapers.Api.Entities;

namespace CallForPapers.Api.Dtos;

/// <summary>Event details shared by the public submit form and the admin editor.</summary>
public class EventInput
{
    [Required, StringLength(300, MinimumLength = 5)]
    public string Title { get; set; } = "";

    [StringLength(4000)]
    public string? Summary { get; set; }

    [Required, StringLength(100)]
    public string EventTypeSlug { get; set; } = "";

    [MinLength(1, ErrorMessage = "Choose at least one field."), MaxLength(5, ErrorMessage = "Choose at most five fields.")]
    public List<string> FieldSlugs { get; set; } = [];

    [Required, StringLength(300, MinimumLength = 2)]
    public string OrganiserName { get; set; } = "";

    [Url, StringLength(500)]
    public string? OrganiserWebsite { get; set; }

    public OrganiserKind? OrganiserKind { get; set; }

    public EventMode Mode { get; set; } = EventMode.InPerson;

    [StringLength(100)]
    public string? City { get; set; }

    [StringLength(300)]
    public string? Venue { get; set; }

    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public DateOnly? SubmissionDeadline { get; set; }
    public DateOnly? NotificationDate { get; set; }
    public DateOnly? CameraReadyDate { get; set; }

    [StringLength(200)]
    public string? Fee { get; set; }

    [StringLength(200)]
    public string? Publisher { get; set; }

    [Required, Url, StringLength(500)]
    public string OfficialUrl { get; set; } = "";
}

/// <summary>The public "submit an event" form.</summary>
public class SubmitEventRequest : EventInput
{
    [Required, StringLength(200, MinimumLength = 2)]
    public string SubmitterName { get; set; } = "";

    [Required, EmailAddress, StringLength(254)]
    public string SubmitterEmail { get; set; } = "";

    [StringLength(1000)]
    public string? NotesForAdmin { get; set; }

    /// <summary>Honeypot: hidden from people, so only bots fill it in.</summary>
    public string? Website { get; set; }
}

/// <summary>Admin create/edit, and the approve step for a submission.</summary>
public class AdminEventInput : EventInput
{
    /// <summary>Use this existing organiser instead of matching by name.</summary>
    public string? OrganiserSlug { get; set; }

    public EventStatus Status { get; set; } = EventStatus.Draft;
    public bool IsVerified { get; set; }
}
