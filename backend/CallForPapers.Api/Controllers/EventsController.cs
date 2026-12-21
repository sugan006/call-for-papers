using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Controllers;

[ApiController]
[Route("api/events")]
public class EventsController(AppDbContext db, TimeProvider clock) : ControllerBase
{
    private const int MaxPageSize = 50;

    /// <summary>Lists published events with search, filters, sorting and paging.</summary>
    [HttpGet]
    public async Task<ActionResult<PagedResult<EventListItemDto>>> List([FromQuery] EventQuery query, CancellationToken ct)
    {
        var today = SriLankaTime.Today(clock);
        var page = Math.Max(1, query.Page);
        var pageSize = Math.Clamp(query.PageSize, 1, MaxPageSize);

        var filtered = EventFilters.Apply(db.Events.AsNoTracking(), query, today);
        var total = await filtered.CountAsync(ct);

        var events = await EventFilters.Sort(filtered, query.Sort, today)
            .Include(e => e.EventType)
            .Include(e => e.Organiser)
            .Include(e => e.EventFields).ThenInclude(ef => ef.Field)
            .AsSplitQuery()
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var items = events.Select(e => EventMapper.ToListItem(e, today)).ToList();
        return new PagedResult<EventListItemDto>(items, page, pageSize, total);
    }

    /// <summary>One event by its slug. Drafts are never shown; past events stay visible.</summary>
    [HttpGet("{slug}")]
    public async Task<ActionResult<EventDetailDto>> Get(string slug, CancellationToken ct)
    {
        var ev = await db.Events.AsNoTracking()
            .Include(e => e.EventType)
            .Include(e => e.Organiser)
            .Include(e => e.EventFields).ThenInclude(ef => ef.Field)
            .AsSplitQuery()
            .FirstOrDefaultAsync(e => e.Slug == slug && e.Status != EventStatus.Draft, ct);

        if (ev is null) return NotFound();
        return EventMapper.ToDetail(ev, SriLankaTime.Today(clock));
    }
}
