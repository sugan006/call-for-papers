using System.ComponentModel.DataAnnotations;
using CallForPapers.Api.Entities;

namespace CallForPapers.Api.Dtos;

public record LoginRequest([Required, EmailAddress] string Email, [Required] string Password);

public record LoginResponse(string Token, DateTimeOffset ExpiresAt, string Email);

public record AdminEventListItemDto(
    int Id,
    string Slug,
    string Title,
    string OrganiserName,
    string Type,
    DateOnly StartDate,
    DateOnly? SubmissionDeadline,
    EventStatus Status,
    bool IsVerified,
    DateTimeOffset UpdatedAt);

public record AdminEventDto(
    int Id,
    string Slug,
    EventStatus Status,
    bool IsVerified,
    DateTimeOffset? VerifiedAt,
    string OrganiserSlug,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt,
    EventInput Event);

public record AdminDashboardDto(int PendingSubmissions, int PublishedUpcoming, int Drafts, int Unverified);
