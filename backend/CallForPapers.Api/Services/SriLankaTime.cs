namespace CallForPapers.Api.Services;

/// <summary>Deadlines are judged by the date in Sri Lanka, not the server's time zone.</summary>
public static class SriLankaTime
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Colombo");

    public static DateOnly Today(TimeProvider clock) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), Zone).DateTime);
}
