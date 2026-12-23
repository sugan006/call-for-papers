using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace CallForPapers.Api.Services;

public static partial class Slugs
{
    private const int MaxLength = 80;

    /// <summary>"Demo Conference on AI 2027!" becomes "demo-conference-on-ai-2027".</summary>
    public static string From(string text)
    {
        var normalized = text.Normalize(NormalizationForm.FormD);
        var ascii = new StringBuilder(normalized.Length);
        foreach (var c in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark) ascii.Append(c);
        }

        var slug = NonAlphanumeric().Replace(ascii.ToString().ToLowerInvariant(), "-").Trim('-');
        if (slug.Length > MaxLength) slug = slug[..MaxLength].TrimEnd('-');
        return slug.Length == 0 ? "event" : slug;
    }

    /// <summary>Adds -2, -3 … until the slug is free.</summary>
    public static async Task<string> UniqueAsync(string baseSlug, Func<string, Task<bool>> exists)
    {
        var candidate = baseSlug;
        for (var i = 2; await exists(candidate); i++) candidate = $"{baseSlug}-{i}";
        return candidate;
    }

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NonAlphanumeric();
}
