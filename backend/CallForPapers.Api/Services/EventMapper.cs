using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;

namespace CallForPapers.Api.Services;

/// <summary>Maps loaded events (with EventType, Organiser and Fields included) to API shapes.</summary>
public static class EventMapper
{
    public static EventListItemDto ToListItem(Event e, DateOnly today)
    {
        var (state, daysLeft) = Deadlines.Evaluate(e.SubmissionDeadline, today);
        return new EventListItemDto(
            e.Slug, e.Title, e.EventType.Family, e.EventType.Name,
            e.Organiser.Name, e.Organiser.Slug,
            e.EventFields.Select(f => f.Field.Name).OrderBy(n => n).ToList(),
            e.StartDate, e.EndDate, e.SubmissionDeadline, state, daysLeft,
            e.Mode, e.City, e.Publisher, e.IsVerified, e.IsFeatured);
    }

    public static EventDetailDto ToDetail(Event e, DateOnly today)
    {
        var (state, daysLeft) = Deadlines.Evaluate(e.SubmissionDeadline, today);
        return new EventDetailDto(
            e.Slug, e.Title, e.Summary, e.EventType.Family, e.EventType.Name,
            new OrganiserSummaryDto(e.Organiser.Slug, e.Organiser.Name, e.Organiser.Kind, e.Organiser.City, e.Organiser.WebsiteUrl),
            e.EventFields.Select(f => new FieldDto(f.Field.Slug, f.Field.Name)).OrderBy(f => f.Name).ToList(),
            e.StartDate, e.EndDate, e.SubmissionDeadline, e.NotificationDate, e.CameraReadyDate,
            state, daysLeft, e.Mode, e.City, e.Venue, e.Fee, e.Publisher, e.OfficialUrl,
            e.IsVerified, e.LastDay < today, e.UpdatedAt);
    }
}
