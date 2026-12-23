using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminEventsController(AppDbContext db, AdminEventService events, TimeProvider clock) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<AdminDashboardDto> Dashboard(CancellationToken ct)
    {
        var today = SriLankaTime.Today(clock);
        return new AdminDashboardDto(
            await db.Submissions.CountAsync(s => s.Status == SubmissionStatus.Pending, ct),
            await db.Events.CountAsync(e => e.Status == EventStatus.Published && (e.EndDate ?? e.StartDate) >= today, ct),
            await db.Events.CountAsync(e => e.Status == EventStatus.Draft, ct),
            await db.Events.CountAsync(e => e.Status == EventStatus.Published && !e.IsVerified, ct));
    }

    /// <summary>All events in every status, newest changes first.</summary>
    [HttpGet("events")]
    public async Task<IReadOnlyList<AdminEventListItemDto>> List([FromQuery] EventStatus? status, [FromQuery] string? q, CancellationToken ct)
    {
        var query = db.Events.AsNoTracking();
        if (status is { } s) query = query.Where(e => e.Status == s);
        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim().ToLower();
            query = query.Where(e => e.Title.ToLower().Contains(term) || e.Organiser.Name.ToLower().Contains(term));
        }

        return await query.OrderByDescending(e => e.UpdatedAt).Take(200)
            .Select(e => new AdminEventListItemDto(e.Id, e.Slug, e.Title, e.Organiser.Name, e.EventType.Name,
                e.StartDate, e.SubmissionDeadline, e.Status, e.IsVerified, e.UpdatedAt))
            .ToListAsync(ct);
    }

    [HttpGet("events/{id:int}")]
    public async Task<ActionResult<AdminEventDto>> Get(int id, CancellationToken ct) =>
        await LoadDto(db, id, ct) is { } dto ? dto : NotFound();

    [HttpPost("events")]
    public async Task<ActionResult<AdminEventDto>> Create(AdminEventInput input, CancellationToken ct)
    {
        var errors = await events.ValidateAsync(input, ct);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var ev = await events.CreateAsync(input, ct);
        var dto = await LoadDto(db, ev.Id, ct);
        return CreatedAtAction(nameof(Get), new { id = ev.Id }, dto);
    }

    [HttpPut("events/{id:int}")]
    public async Task<ActionResult<AdminEventDto>> Update(int id, AdminEventInput input, CancellationToken ct)
    {
        var errors = await events.ValidateAsync(input, ct);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var ev = await events.UpdateAsync(id, input, ct);
        if (ev is null) return NotFound();
        return await LoadDto(db, id, ct) is { } dto ? dto : NotFound();
    }

    internal static async Task<AdminEventDto?> LoadDto(AppDbContext db, int id, CancellationToken ct)
    {
        var e = await db.Events.AsNoTracking()
            .Include(x => x.EventType)
            .Include(x => x.Organiser)
            .Include(x => x.EventFields).ThenInclude(f => f.Field)
            .AsSplitQuery()
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        return e is null
            ? null
            : new AdminEventDto(e.Id, e.Slug, e.Status, e.IsVerified, e.VerifiedAt, e.Organiser.Slug,
                e.CreatedAt, e.UpdatedAt, AdminEventService.ToInput(e));
    }
}
