namespace CallForPapers.Api.Entities;

public class Organiser
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
    public OrganiserKind Kind { get; set; }
    public string? City { get; set; }
    public string? WebsiteUrl { get; set; }
    public string? LogoUrl { get; set; }

    public List<Event> Events { get; set; } = [];
}
