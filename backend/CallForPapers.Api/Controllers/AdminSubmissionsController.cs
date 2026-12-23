using System.Text.Json;
using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Controllers;

[ApiController]
[Route("api/admin/submissions")]
[Authorize(Roles = "Admin")]
public class AdminSubmissionsController(AppDbContext db, AdminEventService events) : ControllerBase
{
    [HttpGet]
    public async Task<IReadOnlyList<SubmissionListItemDto>> List([FromQuery] SubmissionStatus? status, CancellationToken ct)
    {
        var query = db.Submissions.AsNoTracking();
        if (status is { } s) query = query.Where(x => x.Status == s);
        var rows = await query.OrderByDescending(x => x.CreatedAt).Take(200).ToListAsync(ct);

        return rows.Select(x =>
        {
            var payload = Read(x);
            return new SubmissionListItemDto(x.Id, payload.Event.Title, payload.Event.OrganiserName, payload.Event.StartDate,
                x.SubmitterName, x.SubmitterEmail, x.Status, x.CreatedAt);
        }).ToList();
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SubmissionDetailDto>> Get(int id, CancellationToken ct)
    {
        var x = await db.Submissions.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (x is null) return NotFound();
        var payload = Read(x);
        return new SubmissionDetailDto(x.Id, x.Status, x.SubmitterName, x.SubmitterEmail, payload.NotesForAdmin,
            x.ReviewNote, x.EventId, x.CreatedAt, x.ReviewedAt, payload.Event);
    }

    /// <summary>Creates the event from the admin's checked (and possibly edited) version of the submission.</summary>
    [HttpPost("{id:int}/approve")]
    public async Task<ActionResult<AdminEventDto>> Approve(int id, AdminEventInput input, CancellationToken ct)
    {
        var submission = await db.Submissions.FirstOrDefaultAsync(s => s.Id == id, ct);
        if (submission is null) return NotFound();
        if (submission.Status != SubmissionStatus.Pending)
            return Problem(statusCode: StatusCodes.Status409Conflict, title: "This submission has already been reviewed.");

        var errors = await events.ValidateAsync(input, ct);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var ev = await events.CreateAsync(input, ct);
        submission.Status = SubmissionStatus.Approved;
        submission.EventId = ev.Id;
        submission.ReviewedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);

        return await AdminEventsController.LoadDto(db, ev.Id, ct) is { } dto ? dto : NotFound();
    }

    [HttpPost("{id:int}/reject")]
    public async Task<IActionResult> Reject(int id, RejectSubmissionRequest request, CancellationToken ct)
    {
        var submission = await db.Submissions.FirstOrDefaultAsync(s => s.Id == id, ct);
        if (submission is null) return NotFound();
        if (submission.Status != SubmissionStatus.Pending)
            return Problem(statusCode: StatusCodes.Status409Conflict, title: "This submission has already been reviewed.");

        submission.Status = SubmissionStatus.Rejected;
        submission.ReviewNote = string.IsNullOrWhiteSpace(request.Note) ? null : request.Note.Trim();
        submission.ReviewedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static SubmissionPayload Read(Submission s) =>
        JsonSerializer.Deserialize<SubmissionPayload>(s.PayloadJson, SubmissionsController.Json)
        ?? throw new InvalidOperationException($"Submission {s.Id} has an unreadable payload.");
}
