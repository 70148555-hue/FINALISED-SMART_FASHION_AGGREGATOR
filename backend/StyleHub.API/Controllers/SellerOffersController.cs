using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StyleHub.API.Data;

namespace StyleHub.API.Controllers;

[ApiController]
[Route("api/productprices/product/{productId:int}/offers")]
public sealed class SellerOffersController(ApplicationDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetOffers(int productId, CancellationToken cancellationToken)
    {
        if (!await db.Products.AnyAsync(p => p.Id == productId, cancellationToken))
            return NotFound();

        var history = await db.ProductPrices.AsNoTracking()
            .Where(p => p.ProductId == productId && p.SourceUrl != null)
            .OrderByDescending(p => p.RecordedAt).ThenByDescending(p => p.Id)
            .Select(p => new
            {
                p.ProductId,
                p.SellerId,
                SellerName = p.Seller!.Name,
                p.Price,
                p.OriginalPrice,
                Currency = "PKR",
                p.Availability,
                p.SourceUrl,
                RecordedAt = p.RecordedAt
            })
            .ToListAsync(cancellationToken);

        var offers = history.DistinctBy(p => p.SellerId).OrderBy(p => p.Price);
        return Ok(offers);
    }
}
