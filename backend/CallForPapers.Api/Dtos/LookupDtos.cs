using CallForPapers.Api.Entities;

namespace CallForPapers.Api.Dtos;

public record FieldDto(string Slug, string Name);

public record EventTypeDto(string Slug, string Name, EventFamily Family);

public record OrganiserSummaryDto(string Slug, string Name, OrganiserKind Kind, string? City, string? WebsiteUrl);
