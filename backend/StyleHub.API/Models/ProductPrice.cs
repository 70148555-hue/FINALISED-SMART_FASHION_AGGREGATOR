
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
        public DateTime RecordedAt { get; set; }
    }
}
    