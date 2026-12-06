
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StyleHub.API.Data;
using StyleHub.API.Models;

namespace StyleHub.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductPricesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductPricesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/productprices
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductPrice>>> GetProductPrices()
        {
            var prices = await _context.ProductPrices
                .Include(p => p.Product)
                .Include(p => p.Seller)
                .ToListAsync();

            return Ok(prices);
        }

        // GET: api/productprices/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ProductPrice>> GetProductPrice(int id)
        {
            var price = await _context.ProductPrices
                .Include(p => p.Product)
                .Include(p => p.Seller)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (price == null)
            {
                return NotFound(new
                {
                    message = "Product price not found."
                });
            }

            return Ok(price);
        }

        // GET: api/productprices/product/5
        [HttpGet("product/{productId}")]
        public async Task<ActionResult<IEnumerable<ProductPrice>>> GetPricesByProduct(int productId)
        {
            var prices = await _context.ProductPrices
                .Include(p => p.Product)
                .Include(p => p.Seller)
                .Where(p => p.ProductId == productId)
                .OrderBy(p => p.Price)
                .ToListAsync();

            return Ok(prices);
        }
    }
}
    