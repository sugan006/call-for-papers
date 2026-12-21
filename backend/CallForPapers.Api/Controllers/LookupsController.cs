using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Controllers;

/// <summary>Lists used by the filters and the organiser and field pages.</summary>
[ApiController]
[Route("api")]
public class LookupsController(AppDbContext db) : ControllerBase
{
    [HttpGet("fields")]
    public async Task<IReadOnlyList<FieldDto>> Fields(CancellationToken ct) =>
        await db.Fields.AsNoTracking().OrderBy(f => f.Name)
            .Select(f => new FieldDto(f.Slug, f.Name)).ToListAsync(ct);

    [HttpGet("event-types")]
    public async Task<IReadOnlyList<EventTypeDto>> EventTypes(CancellationToken ct) =>
        await db.EventTypes.AsNoTracking().OrderBy(t => t.Family).ThenBy(t => t.Name)
            .Select(t => new EventTypeDto(t.Slug, t.Name, t.Family)).ToListAsync(ct);

    [HttpGet("organisers")]
    public async Task<IReadOnlyList<OrganiserSummaryDto>> Organisers(CancellationToken ct) =>
        await db.Organisers.AsNoTracking().OrderBy(o => o.Name)
            .Select(o => new OrganiserSummaryDto(o.Slug, o.Name, o.Kind, o.City, o.WebsiteUrl)).ToListAsync(ct);

    [HttpGet("organisers/{slug}")]
    public async Task<ActionResult<OrganiserSummaryDto>> Organiser(string slug, CancellationToken ct)
    {
        var org = await db.Organisers.AsNoTracking()
            .Where(o => o.Slug == slug)
            .Select(o => new OrganiserSummaryDto(o.Slug, o.Name, o.Kind, o.City, o.WebsiteUrl))
            .FirstOrDefaultAsync(ct);

        return org is null ? NotFound() : org;
    }
}
