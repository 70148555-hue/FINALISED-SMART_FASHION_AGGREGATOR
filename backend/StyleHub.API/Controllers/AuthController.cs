
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using StyleHub.API.Models;
using System.ComponentModel.DataAnnotations;

namespace StyleHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;

        public AuthController(
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager)
        {
            _userManager = userManager;
            _roleManager = roleManager;
        }

        [HttpPost("register")]
        [AllowAnonymous]
        public async Task<IActionResult> Register(
            [FromBody] RegisterRequest request)
        {
            var email = request.Email.Trim();

            var existingUser = await _userManager.FindByEmailAsync(email);

            if (existingUser != null)
            {
                return Conflict(new
                {
                    message = "This email is already registered."
                });
            }

            const string roleName = "Customer";

            if (!await _roleManager.RoleExistsAsync(roleName))
            {
                var roleResult = await _roleManager.CreateAsync(
                    new IdentityRole(roleName));

                if (!roleResult.Succeeded)
                {
                    return StatusCode(500, new
                    {
                        message = "Unable to create Customer role."
                    });
                }
            }

            var user = new ApplicationUser
            {
                FullName = request.FullName.Trim(),
                UserName = email,
                Email = email
            };

            var result = await _userManager.CreateAsync(
                user,
                request.Password
            );

            if (!result.Succeeded)
            {
                return BadRequest(new
                {
                    message = string.Join(
                        " ",
                        result.Errors.Select(e => e.Description)
                    )
                });
            }

            var roleAssignment = await _userManager.AddToRoleAsync(
                user,
                roleName
            );

            if (!roleAssignment.Succeeded)
            {
                await _userManager.DeleteAsync(user);

                return BadRequest(new
                {
                    message = "Unable to assign Customer role."
                });
            }

            return Ok(new
            {
                message = "Registration successful!",
                userId = user.Id,
                fullName = user.FullName,
                email = user.Email,
                role = roleName
            });
        }
    }

    public class RegisterRequest
    {
        [Required]
        [StringLength(100, MinimumLength = 2)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(8)]
        public string Password { get; set; } = string.Empty;
    }
}
