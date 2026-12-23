using CallForPapers.Api.Entities;

namespace CallForPapers.Api.Dtos;

public record SubmissionAcceptedDto(string Message);

public record SubmissionListItemDto(
    int Id,
    string Title,
    string OrganiserName,
    DateOnly StartDate,
    string SubmitterName,
    string SubmitterEmail,
    SubmissionStatus Status,
    DateTimeOffset CreatedAt);

public record SubmissionDetailDto(
    int Id,
    SubmissionStatus Status,
    string SubmitterName,
    string SubmitterEmail,
    string? NotesForAdmin,
    string? ReviewNote,
    int? EventId,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ReviewedAt,
    EventInput Event);

public record RejectSubmissionRequest(string? Note);

/// <summary>What is stored as JSON for each submission.</summary>
public record SubmissionPayload(EventInput Event, string? NotesForAdmin);
