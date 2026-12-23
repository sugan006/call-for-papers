using System.Text.Json;
using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Controllers;

/// <summary>The public "submit an event" form. Nothing is published until an admin approves it.</summary>
[ApiController]
[Route("api/submissions")]
public class SubmissionsController(AppDbContext db, ILogger<SubmissionsController> logger) : ControllerBase
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private const string ThankYou = "Thank you. We will review the event and publish it once it is checked.";

    [HttpPost]
    [EnableRateLimiting("submissions")]
    public async Task<ActionResult<SubmissionAcceptedDto>> Submit(SubmitEventRequest request, CancellationToken ct)
    {
        // Bots fill every field, people never see this one: pretend success and store nothing.
        if (!string.IsNullOrWhiteSpace(request.Website))
        {
            logger.LogInformation("Honeypot triggered on a submission; ignored.");
            return Accepted(new SubmissionAcceptedDto(ThankYou));
        }

        EventInputRules.Normalize(request);
        var typeSlugs = await db.EventTypes.Select(t => t.Slug).ToListAsync(ct);
        var fieldSlugs = await db.Fields.Select(f => f.Slug).ToListAsync(ct);
        var errors = EventInputRules.Validate(request, typeSlugs, fieldSlugs);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var eventPart = new EventInput
        {
            Title = request.Title, Summary = request.Summary, EventTypeSlug = request.EventTypeSlug,
            FieldSlugs = request.FieldSlugs, OrganiserName = request.OrganiserName,
            OrganiserWebsite = request.OrganiserWebsite, OrganiserKind = request.OrganiserKind,
            Mode = request.Mode, City = request.City, Venue = request.Venue,
            StartDate = request.StartDate, EndDate = request.EndDate,
            SubmissionDeadline = request.SubmissionDeadline, NotificationDate = request.NotificationDate,
            CameraReadyDate = request.CameraReadyDate, Fee = request.Fee, Publisher = request.Publisher,
            OfficialUrl = request.OfficialUrl,
        };

        db.Submissions.Add(new Submission
        {
            PayloadJson = JsonSerializer.Serialize(new SubmissionPayload(eventPart, request.NotesForAdmin?.Trim()), Json),
            SubmitterName = request.SubmitterName.Trim(),
            SubmitterEmail = request.SubmitterEmail.Trim(),
            Status = SubmissionStatus.Pending,
        });
        await db.SaveChangesAsync(ct);

        return Accepted(new SubmissionAcceptedDto(ThankYou));
    }
}
