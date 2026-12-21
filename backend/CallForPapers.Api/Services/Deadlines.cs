namespace CallForPapers.Api.Services;

public enum DeadlineState
{
    /// <summary>The event has no submission deadline (for example a meetup).</summary>
    None,
    Open,
    ClosingSoon,
    Closed
}

public static class Deadlines
{
    public const int ClosingSoonDays = 7;

    /// <summary>
    /// Works out the deadline state and the days left. The deadline day itself still counts as open (0 days left).
    /// </summary>
    public static (DeadlineState State, int? DaysLeft) Evaluate(DateOnly? deadline, DateOnly today)
    {
        if (deadline is null) return (DeadlineState.None, null);

        var daysLeft = deadline.Value.DayNumber - today.DayNumber;
        if (daysLeft < 0) return (DeadlineState.Closed, daysLeft);

        return (daysLeft <= ClosingSoonDays ? DeadlineState.ClosingSoon : DeadlineState.Open, daysLeft);
    }
}
