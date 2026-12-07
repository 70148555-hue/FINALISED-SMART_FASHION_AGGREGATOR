
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace StyleHub.API.Controllers
{
    [ApiController]
    [Route("api/test-auth")]
    public class TestAuthController : ControllerBase
    {
        [HttpGet("protected")]
        [Authorize]
        public IActionResult Protected()
        {
            return Ok(new
            {
                message = "You are successfully authenticated!",
                email = User.Identity?.Name,
                isAdmin = User.IsInRole("Admin"),

                roles = User.Claims
                    .Where(c => c.Type == ClaimTypes.Role ||
                                c.Type == "role" ||
                                c.Type == "roles")
                    .Select(c => c.Value)
                    .Distinct()
                    .ToList(),

                claims = User.Claims.Select(c => new
                {
                    type = c.Type,
                    value = c.Value
                }).ToList()
            });
        }
    }
}
