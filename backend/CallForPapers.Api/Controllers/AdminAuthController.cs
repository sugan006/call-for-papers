using CallForPapers.Api.Data;
using CallForPapers.Api.Dtos;
using CallForPapers.Api.Entities;
using CallForPapers.Api.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Controllers;

[ApiController]
[Route("api/admin/auth")]
public class AdminAuthController(AppDbContext db, TokenService tokens) : ControllerBase
{
    private static readonly PasswordHasher<AdminUser> Hasher = new();

    // Used when the email is unknown, so a wrong email and a wrong password take the same time.
    private static readonly string DummyHash = Hasher.HashPassword(new AdminUser { Email = "x", PasswordHash = "" }, "dummy-password-123");

    [HttpPost("login")]
    [EnableRateLimiting("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.AdminUsers.FirstOrDefaultAsync(u => u.Email == email, ct);

        var result = Hasher.VerifyHashedPassword(user ?? new AdminUser { Email = email, PasswordHash = "" },
            user?.PasswordHash ?? DummyHash, request.Password);

        if (user is null || result == PasswordVerificationResult.Failed)
            return Problem(statusCode: StatusCodes.Status401Unauthorized, title: "Wrong email or password.");

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = Hasher.HashPassword(user, request.Password);
            await db.SaveChangesAsync(ct);
        }

        var (token, expiresAt) = tokens.Create(user);
        return new LoginResponse(token, expiresAt, user.Email);
    }
}
