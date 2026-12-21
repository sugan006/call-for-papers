namespace CallForPapers.Api.Entities;

public class EventType
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
    public EventFamily Family { get; set; }
}
