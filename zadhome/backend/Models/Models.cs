using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZadHome.API.Models;

public class User
{
    public int Id { get; set; }
    [MaxLength(150)] public string FullName { get; set; } = "";
    [MaxLength(200)] public string Email { get; set; } = "";
    public string? PasswordHash { get; set; }
    public string? GoogleId { get; set; }
    public string Role { get; set; } = "customer";
    public string? Phone { get; set; }
    public string? AvatarUrl { get; set; }
    public bool EmailVerified { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<Review> Reviews { get; set; } = [];
    public ICollection<Wishlist> Wishlists { get; set; } = [];
}

public class Category
{
    public int Id { get; set; }
    [MaxLength(100)] public string NameAr { get; set; } = "";
    [MaxLength(100)] public string NameEn { get; set; } = "";
    [MaxLength(100)] public string Slug { get; set; } = "";
    public string? Icon { get; set; }
    public string? ImageUrl { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Product> Products { get; set; } = [];
}

public class Product
{
    public int Id { get; set; }
    [MaxLength(300)] public string NameAr { get; set; } = "";
    [MaxLength(300)] public string NameEn { get; set; } = "";
    [MaxLength(300)] public string Slug { get; set; } = "";
    public string? DescriptionAr { get; set; }
    public string? DescriptionEn { get; set; }
    public int CategoryId { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Price { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal? OldPrice { get; set; }
    public int Stock { get; set; }
    public string? Sku { get; set; }
    public string Badge { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    [Column(TypeName = "decimal(3,2)")] public decimal Rating { get; set; }
    public int ReviewsCount { get; set; }
    public string? Material { get; set; }
    public string? Dimensions { get; set; }
    public string? Color { get; set; }
    [Column(TypeName = "decimal(6,2)")] public decimal? Weight { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public Category? Category { get; set; }
    public ICollection<ProductImage> Images { get; set; } = [];
    public ICollection<Review> Reviews { get; set; } = [];
}

public class ProductImage
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    [MaxLength(500)] public string ImageUrl { get; set; } = "";
    public bool IsPrimary { get; set; }
    public int SortOrder { get; set; }
    public Product? Product { get; set; }
}

public class Review
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public int UserId { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public bool IsApproved { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public Product? Product { get; set; }
    public User? User { get; set; }
}

public class Order
{
    public int Id { get; set; }
    [MaxLength(20)] public string OrderNumber { get; set; } = "";
    public int? UserId { get; set; }
    [MaxLength(150)] public string FullName { get; set; } = "";
    [MaxLength(200)] public string Email { get; set; } = "";
    [MaxLength(20)] public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    [MaxLength(100)] public string City { get; set; } = "";
    [MaxLength(100)] public string Governorate { get; set; } = "";
    public string? Notes { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Subtotal { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Shipping { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Discount { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Total { get; set; }
    public string PaymentMethod { get; set; } = "cod";
    public string PaymentStatus { get; set; } = "pending";
    public string? PaymentIntentId { get; set; }
    public string OrderStatus { get; set; } = "pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public User? User { get; set; }
    public ICollection<OrderItem> Items { get; set; } = [];
}

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public int ProductId { get; set; }
    [MaxLength(300)] public string ProductName { get; set; } = "";
    public string? ProductImage { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Price { get; set; }
    public int Quantity { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Subtotal { get; set; }
    public Order? Order { get; set; }
    public Product? Product { get; set; }
}

public class Wishlist
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int ProductId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public User? User { get; set; }
    public Product? Product { get; set; }
}

public class ContactMessage
{
    public int Id { get; set; }
    [MaxLength(150)] public string Name { get; set; } = "";
    [MaxLength(200)] public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public string? Subject { get; set; }
    public string Message { get; set; } = "";
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
