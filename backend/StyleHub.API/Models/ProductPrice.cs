
namespace StyleHub.API.Models
{
    public class ProductPrice
    {
        public int Id { get; set; }

        public int ProductId { get; set; }
        public Product? Product { get; set; }

        public int SellerId { get; set; }
        public Seller? Seller { get; set; }

        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public string? SourceUrl { get; set; }
        public string? Availability { get; set; }

        public DateTime? LastCheckedAt { get; set; }
        public DateTime RecordedAt { get; set; }
    }
}
    