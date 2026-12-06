
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StyleHub.API.Data;
using StyleHub.API.Models;

namespace StyleHub.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SeedController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SeedController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> SeedData()
        {
            if (await _context.Categories.AnyAsync())
            {
                return BadRequest("Sample data already exists.");
            }

            var categories = new List<Category>
            {
                new Category { Name = "Men" },
                new Category { Name = "Women" },
                new Category { Name = "Shoes" },
                new Category { Name = "Accessories" }
            };

            _context.Categories.AddRange(categories);
            await _context.SaveChangesAsync();

            var sellers = new List<Seller>
            {
                new Seller
                {
                    Name = "Daraz",
                    Website = "https://www.daraz.pk"
                },
                new Seller
                {
                    Name = "PriceOye",
                    Website = "https://priceoye.pk"
                },
                new Seller
                {
                    Name = "iShopping",
                    Website = "https://www.ishopping.pk"
                }
            };

            _context.Sellers.AddRange(sellers);
            await _context.SaveChangesAsync();

            var products = new List<Product>
            {
                new Product
                {
                    Name = "Classic T-Shirt",
                    Brand = "Nike",
                    Description = "Comfortable casual cotton T-shirt",
                    Price = 3500,
                    ImageUrl = "https://placehold.co/400x400?text=T-Shirt",
                    CategoryId = categories[0].Id
                },
                new Product
                {
                    Name = "Women's Handbag",
                    Brand = "Gucci",
                    Description = "Elegant everyday handbag",
                    Price = 8500,
                    ImageUrl = "https://placehold.co/400x400?text=Handbag",
                    CategoryId = categories[1].Id
                },
                new Product
                {
                    Name = "Running Shoes",
                    Brand = "Adidas",
                    Description = "Lightweight running shoes",
                    Price = 6500,
                    ImageUrl = "https://placehold.co/400x400?text=Shoes",
                    CategoryId = categories[2].Id
                },
                new Product
                {
                    Name = "Classic Watch",
                    Brand = "Casio",
                    Description = "Stylish everyday wristwatch",
                    Price = 5000,
                    ImageUrl = "https://placehold.co/400x400?text=Watch",
                    CategoryId = categories[3].Id
                }
            };

            _context.Products.AddRange(products);
            await _context.SaveChangesAsync();

            var productPrices = new List<ProductPrice>();

            foreach (var product in products)
            {
                productPrices.Add(new ProductPrice
                {
                    ProductId = product.Id,
                    SellerId = sellers[0].Id,
                    Price = product.Price,
                    RecordedAt = DateTime.UtcNow
                });

                productPrices.Add(new ProductPrice
                {
                    ProductId = product.Id,
                    SellerId = sellers[1].Id,
                    Price = product.Price - 300,
                    RecordedAt = DateTime.UtcNow
                });

                productPrices.Add(new ProductPrice
                {
                    ProductId = product.Id,
                    SellerId = sellers[2].Id,
                    Price = product.Price + 200,
                    RecordedAt = DateTime.UtcNow
                });
            }

            _context.ProductPrices.AddRange(productPrices);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "StyleHub sample data added successfully!",
                categories = categories.Count,
                sellers = sellers.Count,
                products = products.Count,
                priceRecords = productPrices.Count
            });
        }
    }
}
