using Microsoft.AspNetCore.Mvc;

namespace CallForPapers.Api.Controllers;

/// <summary>Lightweight check used by the frontend to wake the free-tier server.</summary>
[ApiController]
[Route("api/health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new { status = "ok" });
}
