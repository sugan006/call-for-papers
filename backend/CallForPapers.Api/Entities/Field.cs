namespace CallForPapers.Api.Entities;

public class Field
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
}

public class EventField
{
    public int EventId { get; set; }
    public Event Event { get; set; } = null!;

    public int FieldId { get; set; }
    public Field Field { get; set; } = null!;
}
