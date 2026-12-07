using Microsoft.AspNetCore.Identity;

namespace StyleHub.API.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FullName { get; set; } = string.Empty;
    }
}