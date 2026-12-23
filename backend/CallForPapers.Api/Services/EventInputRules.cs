using CallForPapers.Api.Dtos;

namespace CallForPapers.Api.Services;

/// <summary>Checks that go beyond attribute validation: date order and known lookups.</summary>
public static class EventInputRules
{
    public static Dictionary<string, string[]> Validate(
        EventInput input, IReadOnlyCollection<string> knownTypeSlugs, IReadOnlyCollection<string> knownFieldSlugs)
    {
        var errors = new Dictionary<string, string[]>();
        void Add(string key, string message) => errors[key] = [message];

        if (input.StartDate == default)
            Add(nameof(input.StartDate), "The event start date is required.");

        if (input.EndDate is { } end && end < input.StartDate)
            Add(nameof(input.EndDate), "The end date cannot be before the start date.");

        if (input.SubmissionDeadline is { } deadline && deadline > (input.EndDate ?? input.StartDate))
            Add(nameof(input.SubmissionDeadline), "The submission deadline cannot be after the event ends.");

        if (input.NotificationDate is { } notify && input.SubmissionDeadline is { } d1 && notify < d1)
            Add(nameof(input.NotificationDate), "Notification cannot be before the submission deadline.");

        if (input.CameraReadyDate is { } cameraReady && input.NotificationDate is { } n1 && cameraReady < n1)
            Add(nameof(input.CameraReadyDate), "Camera-ready cannot be before the notification date.");

        if (!knownTypeSlugs.Contains(input.EventTypeSlug))
            Add(nameof(input.EventTypeSlug), "Choose a valid event type.");

        var unknownFields = input.FieldSlugs.Where(f => !knownFieldSlugs.Contains(f)).ToList();
        if (unknownFields.Count > 0)
            Add(nameof(input.FieldSlugs), $"Unknown field(s): {string.Join(", ", unknownFields)}.");

        if (input.FieldSlugs.Distinct().Count() != input.FieldSlugs.Count)
            Add(nameof(input.FieldSlugs), "Each field can be chosen once.");

        if (input.Mode != Entities.EventMode.Online && string.IsNullOrWhiteSpace(input.City))
            Add(nameof(input.City), "City is required for in-person and hybrid events.");

        return errors;
    }

    /// <summary>Trims text and turns empty strings into nulls, so the database stays clean.</summary>
    public static void Normalize(EventInput input)
    {
        static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

        input.Title = input.Title.Trim();
        input.Summary = Clean(input.Summary);
        input.EventTypeSlug = input.EventTypeSlug.Trim();
        input.FieldSlugs = input.FieldSlugs.Select(f => f.Trim()).Where(f => f.Length > 0).ToList();
        input.OrganiserName = input.OrganiserName.Trim();
        input.OrganiserWebsite = Clean(input.OrganiserWebsite);
        input.City = Clean(input.City);
        input.Venue = Clean(input.Venue);
        input.Fee = Clean(input.Fee);
        input.Publisher = Clean(input.Publisher);
        input.OfficialUrl = input.OfficialUrl.Trim();
    }
}
