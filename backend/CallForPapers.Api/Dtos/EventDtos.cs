using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;

namespace CallForPapers.Api.Dtos;

/// <summary>Query string for GET /api/events. Slugs are used for type, field and organiser.</summary>
public class EventQuery
{
    public string? Q { get; set; }
    public EventFamily? Family { get; set; }
    public string? Type { get; set; }
    public string? Field { get; set; }
    public string? Organiser { get; set; }
    public string? City { get; set; }
    public EventMode? Mode { get; set; }
    public int? Year { get; set; }
    public int? Month { get; set; }

    /// <summary>Only events still accepting submissions.</summary>
    public bool OpenOnly { get; set; }

    /// <summary>Include events that have already ended.</summary>
    public bool IncludePast { get; set; }

    /// <summary>deadline (default), date or newest.</summary>
    public string? Sort { get; set; }

    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
}

public record EventListItemDto(
    string Slug,
    string Title,
    EventFamily Family,
    string Type,
    string OrganiserName,
    string OrganiserSlug,
    IReadOnlyList<string> Fields,
    DateOnly StartDate,
    DateOnly? EndDate,
    DateOnly? SubmissionDeadline,
    DeadlineState DeadlineState,
    int? DaysLeft,
    EventMode Mode,
    string? City,
    string? Publisher,
    bool IsVerified,
    bool IsFeatured);

public record EventDetailDto(
    string Slug,
    string Title,
    string? Summary,
    EventFamily Family,
    string Type,
    OrganiserSummaryDto Organiser,
    IReadOnlyList<FieldDto> Fields,
    DateOnly StartDate,
    DateOnly? EndDate,
    DateOnly? SubmissionDeadline,
    DateOnly? NotificationDate,
    DateOnly? CameraReadyDate,
    DeadlineState DeadlineState,
    int? DaysLeft,
    EventMode Mode,
    string? City,
    string? Venue,
    string? Fee,
    string? Publisher,
    string OfficialUrl,
    bool IsVerified,
    bool IsPast,
    DateTimeOffset UpdatedAt);

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount)
{
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);
}
