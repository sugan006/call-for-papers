using CallForPapers.Api.Services;

namespace CallForPapers.Tests;

public class DeadlinesTests
{
    private static readonly DateOnly Today = new(2027, 1, 10);

    [Fact]
    public void No_deadline_is_none()
    {
        var (state, days) = Deadlines.Evaluate(null, Today);
        Assert.Equal(DeadlineState.None, state);
        Assert.Null(days);
    }

    [Fact]
    public void Deadline_today_is_still_open_with_zero_days_left()
    {
        var (state, days) = Deadlines.Evaluate(Today, Today);
        Assert.Equal(DeadlineState.ClosingSoon, state);
        Assert.Equal(0, days);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(7)]
    public void Within_seven_days_is_closing_soon(int daysAhead)
    {
        var (state, days) = Deadlines.Evaluate(Today.AddDays(daysAhead), Today);
        Assert.Equal(DeadlineState.ClosingSoon, state);
        Assert.Equal(daysAhead, days);
    }

    [Fact]
    public void More_than_seven_days_is_open()
    {
        var (state, days) = Deadlines.Evaluate(Today.AddDays(8), Today);
        Assert.Equal(DeadlineState.Open, state);
        Assert.Equal(8, days);
    }

    [Fact]
    public void Past_deadline_is_closed()
    {
        var (state, days) = Deadlines.Evaluate(Today.AddDays(-1), Today);
        Assert.Equal(DeadlineState.Closed, state);
        Assert.Equal(-1, days);
    }
}
