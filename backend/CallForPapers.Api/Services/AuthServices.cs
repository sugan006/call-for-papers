using System.Security.Claims;
using System.Text;
using CallForPapers.Api.Data;
using CallForPapers.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace CallForPapers.Api.Services;

public class JwtOptions
{
    public const string Section = "Jwt";

    /// <summary>At least 32 characters. Set with user-secrets locally and an environment variable in production.</summary>
    public string Key { get; set; } = "";
    public string Issuer { get; set; } = "callforpapers-api";
    public string Audience { get; set; } = "callforpapers-admin";
    public int ExpiryHours { get; set; } = 8;

    public SymmetricSecurityKey SigningKey() => new(Encoding.UTF8.GetBytes(Key));
}

public class TokenService(JwtOptions options, TimeProvider clock)
{
    public (string Token, DateTimeOffset ExpiresAt) Create(AdminUser user)
    {
        var expires = clock.GetUtcNow().AddHours(options.ExpiryHours);
        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = options.Issuer,
            Audience = options.Audience,
            Expires = expires.UtcDateTime,
            Subject = new ClaimsIdentity(
            [
                new Claim("sub", user.Id.ToString()),
                new Claim("email", user.Email),
                new Claim("role", user.Role),
            ]),
            SigningCredentials = new SigningCredentials(options.SigningKey(), SecurityAlgorithms.HmacSha256),
        };
        return (new JsonWebTokenHandler().CreateToken(descriptor), expires);
    }
}

/// <summary>Creates the first admin from configuration when no admin exists yet.</summary>
public static class AdminBootstrap
{
    public static async Task EnsureAdminAsync(AppDbContext db, IConfiguration config, ILogger logger)
    {
        if (await db.AdminUsers.AnyAsync()) return;

        var email = config["Admin:Email"];
        var password = config["Admin:Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            logger.LogWarning("No admin user exists. Set Admin:Email and Admin:Password to create one.");
            return;
        }

        if (password.Length < 12)
        {
            logger.LogWarning("Admin:Password must be at least 12 characters. No admin was created.");
            return;
        }

        var admin = new AdminUser { Email = email.Trim().ToLowerInvariant(), PasswordHash = "" };
        admin.PasswordHash = new PasswordHasher<AdminUser>().HashPassword(admin, password);
        db.AdminUsers.Add(admin);
        await db.SaveChangesAsync();
        logger.LogInformation("Created the first admin user {Email}.", admin.Email);
    }
}
