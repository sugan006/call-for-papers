using CallForPapers.Api.Services;

namespace CallForPapers.Tests;

public class SlugsTests
{
    [Theory]
    [InlineData("Demo Conference on AI 2027!", "demo-conference-on-ai-2027")]
    [InlineData("  Café & Résumé  ", "cafe-resume")]
    [InlineData("IEEE --- Section", "ieee-section")]
    [InlineData("!!!", "event")]
    public void From_makes_lowercase_dashed_slugs(string input, string expected)
    {
        Assert.Equal(expected, Slugs.From(input));
    }

    [Fact]
    public void From_limits_length()
    {
        Assert.True(Slugs.From(new string('a', 200)).Length <= 80);
    }

    [Fact]
    public async Task UniqueAsync_adds_a_number_when_taken()
    {
        var taken = new HashSet<string> { "conf", "conf-2" };
        var slug = await Slugs.UniqueAsync("conf", s => Task.FromResult(taken.Contains(s)));
        Assert.Equal("conf-3", slug);
    }
}
