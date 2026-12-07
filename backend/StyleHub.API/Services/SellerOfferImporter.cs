using System.Data;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using StyleHub.API.Data;
using StyleHub.API.Models;

namespace StyleHub.API.Services;

public sealed class SellerOfferImporter(ApplicationDbContext db)
{
    private static readonly JsonSerializerOptions JsonOptions =
        new(JsonSerializerDefaults.Web);

    public async Task<(int ProductId, int Added)> ImportAsync(string path)
    {
        await using var file = File.OpenRead(path);
        var batch = await JsonSerializer.DeserializeAsync<OfferBatch>(file, JsonOptions)
            ?? throw new InvalidDataException("The offer file is empty.");

        Validate(batch);
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var category = await db.Categories.SingleOrDefaultAsync(c => c.Name == batch.Category)
            ?? db.Categories.Add(new Category { Name = batch.Category }).Entity;

        // The batch names one manually confirmed product variant.
        var product = await db.Products.SingleOrDefaultAsync(
            p => p.Name == batch.ProductName && p.Brand == batch.Brand
                && p.Category!.Name == batch.Category);
        if (product is null)
        {
            product = new Product { Name = batch.ProductName, Brand = batch.Brand, Category = category };
            db.Products.Add(product);
        }

        if (string.IsNullOrWhiteSpace(product.ImageUrl))
        {
            foreach (var input in batch.Offers)
            {
                if (Uri.TryCreate(input.ImageUrl, UriKind.Absolute, out var image)
                    && image.Scheme == Uri.UriSchemeHttps && string.IsNullOrEmpty(image.UserInfo))
                {
                    product.ImageUrl = image.AbsoluteUri;
                    break;
                }
            }
        }

        int added = 0;
        foreach (var input in batch.Offers)
        {
            var seller = await db.Sellers.SingleOrDefaultAsync(s => s.Name == input.SellerName)
                ?? db.Sellers.Add(new Seller
                {
                    Name = input.SellerName,
                    Website = new Uri(input.SourceUrl).GetLeftPart(UriPartial.Authority)
                }).Entity;

            // An importer batch has at most one offer per seller for this variant.
            var latest = await db.ProductPrices
                .Where(p => p.ProductId == product.Id && p.SellerId == seller.Id && p.SourceUrl != null)
                .OrderByDescending(p => p.RecordedAt).ThenByDescending(p => p.Id)
                .FirstOrDefaultAsync();

            var recordedAt = input.RecordedAt.UtcDateTime;
            if (latest is not null && (latest.LastCheckedAt ?? latest.RecordedAt) >= recordedAt)
                continue;

            if (latest is not null && latest.Price == input.Price
                && latest.OriginalPrice == input.OriginalPrice && latest.SourceUrl == input.SourceUrl
                && latest.Availability == input.Availability)
            {
                latest.LastCheckedAt = recordedAt;
                continue;
            }

            db.ProductPrices.Add(new ProductPrice
            {
                Product = product,
                Seller = seller,
                Price = input.Price,
                OriginalPrice = input.OriginalPrice,
                Availability = input.Availability,
                SourceUrl = input.SourceUrl,
                LastCheckedAt = recordedAt,
                RecordedAt = recordedAt
            });
            added++;
        }

        await db.SaveChangesAsync();

        // Keep the catalog price aligned with the current seller offers.
        var current = (await db.ProductPrices
            .Where(p => p.ProductId == product.Id && p.SourceUrl != null)
            .OrderByDescending(p => p.RecordedAt).ThenByDescending(p => p.Id)
            .ToListAsync())
            .DistinctBy(p => p.SellerId)
            .ToList();
        var inStock = current.Where(p => p.Availability == "in-stock").ToList();
        product.Price = (inStock.Count > 0 ? inStock : current).Min(p => p.Price);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return (product.Id, added);
    }

    private static void Validate(OfferBatch batch)
    {
        if (string.IsNullOrWhiteSpace(batch.ProductName) || string.IsNullOrWhiteSpace(batch.Brand)
            || string.IsNullOrWhiteSpace(batch.Category)
            || batch.Offers is null || batch.Offers.Count == 0)
            throw new InvalidDataException("Supply a product name, brand, category, and at least one offer.");

        var sellers = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var offer in batch.Offers)
        {
            if (offer is null || string.IsNullOrWhiteSpace(offer.SellerName)
                || !sellers.Add(offer.SellerName.Trim())
                || !ValidPrice(offer.Price)
                || (offer.OriginalPrice is decimal original && !ValidPrice(original))
                || offer.Currency != "PKR"
                || offer.Availability is not ("in-stock" or "out-of-stock" or "unknown")
                || offer.RecordedAt == default
                || !Uri.TryCreate(offer.SourceUrl, UriKind.Absolute, out var link)
                || link.Scheme != Uri.UriSchemeHttps)
                throw new InvalidDataException("Use one unique seller per batch, a valid PKR price and timestamp, a supported stock status, and an HTTPS product URL.");
        }
    }

    private static bool ValidPrice(decimal price) =>
        price > 0 && price <= 9999999999999999.99m && decimal.Round(price, 2) == price;

    private sealed record OfferBatch(
        string ProductName, string Brand, string Category, List<OfferInput> Offers);

    private sealed record OfferInput(
        string SellerName, decimal Price, decimal? OriginalPrice, string Currency,
        string Availability, string SourceUrl, DateTimeOffset RecordedAt, string? ImageUrl);
}
