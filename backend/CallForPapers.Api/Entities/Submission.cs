namespace CallForPapers.Api.Entities;

/// <summary>
/// An event sent in through the public form. It goes live only after an admin approves it.
/// </summary>
public class Submission
{
    public int Id { get; set; }

    /// <summary>The submitted event details as JSON.</summary>
    public required string PayloadJson { get; set; }

    public required string SubmitterName { get; set; }
    public required string SubmitterEmail { get; set; }

    public SubmissionStatus Status { get; set; } = SubmissionStatus.Pending;
    public string? ReviewNote { get; set; }

    /// <summary>The event created from this submission, once approved.</summary>
    public int? EventId { get; set; }

    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ReviewedAt { get; set; }
}
