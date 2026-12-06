
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StyleHub.API.Data;
using StyleHub.API.Models;

namespace StyleHub.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SellersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SellersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/sellers
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Seller>>> GetSellers()
        {
            var sellers = await _context.Sellers.ToListAsync();

            return Ok(sellers);
        }

        // GET: api/sellers/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Seller>> GetSeller(int id)
        {
            var seller = await _context.Sellers
                .FirstOrDefaultAsync(s => s.Id == id);

            if (seller == null)
            {
                return NotFound(new
                {
                    message = "Seller not found."
                });
            }

            return Ok(seller);
        }
    }
}
