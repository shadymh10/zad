using System.ComponentModel.DataAnnotations;

namespace ZadHome.API.DTOs;

// Auth
public record RegisterDto(
    [Required, MaxLength(150)] string FullName,
    [Required, EmailAddress] string Email,
    [Required, MinLength(8)] string Password,
    string? Phone
);

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public class AuthResponseDto
{
    public string AccessToken { get; set; } = "";
    public string RefreshToken { get; set; } = "";
    public UserDto User { get; set; } = new();
}

public class UserDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Role { get; set; } = "";
    public string? Phone { get; set; }
    public string? AvatarUrl { get; set; }
}

// Products
public class ProductFilterDto
{
    public string? CategorySlug { get; set; }
    public string? Search { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public bool? IsFeatured { get; set; }
    public string SortBy { get; set; } = "default";
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
}

public class ProductListDto
{
    public int Id { get; set; }
    public string NameAr { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string Slug { get; set; } = "";
    public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }
    public string Badge { get; set; } = "";
    public decimal Rating { get; set; }
    public int ReviewsCount { get; set; }
    public string? PrimaryImage { get; set; }
    public string CategoryNameAr { get; set; } = "";
    public string CategorySlug { get; set; } = "";
    public int Stock { get; set; }
    public bool IsFeatured { get; set; }
}

public class ProductDetailDto : ProductListDto
{
    public string? DescriptionAr { get; set; }
    public string? DescriptionEn { get; set; }
    public string? Sku { get; set; }
    public string? Material { get; set; }
    public string? Dimensions { get; set; }
    public string? Color { get; set; }
    public decimal? Weight { get; set; }
    public List<string> Images { get; set; } = [];
    public List<ReviewDto> Reviews { get; set; } = [];
}

public class CreateProductDto
{
    [Required] public string NameAr { get; set; } = "";
    [Required] public string NameEn { get; set; } = "";
    public string? DescriptionAr { get; set; }
    public string? DescriptionEn { get; set; }
    [Required] public int CategoryId { get; set; }
    [Required, Range(0, 9999999)] public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }
    [Range(0, 99999)] public int Stock { get; set; }
    public string? Sku { get; set; }
    public string? Badge { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    public string? Material { get; set; }
    public string? Dimensions { get; set; }
    public string? Color { get; set; }
    public decimal? Weight { get; set; }
    public List<string> ImageUrls { get; set; } = [];
}

// Categories
public class CategoryDto
{
    public int Id { get; set; }
    public string NameAr { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string Slug { get; set; } = "";
    public string? Icon { get; set; }
    public string? ImageUrl { get; set; }
    public int ProductCount { get; set; }
}

// Reviews
public class ReviewDto
{
    public int Id { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public string UserName { get; set; } = "";
    public DateTime CreatedAt { get; set; }
}

public record AddReviewDto(
    [Required, Range(1, 5)] int Rating,
    [MaxLength(1000)] string? Comment
);

// Orders
public class CreateOrderDto
{
    [Required] public string FullName { get; set; } = "";
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required] public string Phone { get; set; } = "";
    [Required] public string Address { get; set; } = "";
    [Required] public string City { get; set; } = "";
    [Required] public string Governorate { get; set; } = "";
    public string? Notes { get; set; }
    [Required] public string PaymentMethod { get; set; } = "cod";
    [Required, MinLength(1)] public List<OrderItemInputDto> Items { get; set; } = [];
}

public class OrderItemInputDto
{
    [Required] public int ProductId { get; set; }
    [Required, Range(1, 100)] public int Quantity { get; set; }
}

public class OrderResponseDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = "";
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    public string City { get; set; } = "";
    public string Governorate { get; set; } = "";
    public string? Notes { get; set; }
    public decimal Subtotal { get; set; }
    public decimal Shipping { get; set; }
    public decimal Discount { get; set; }
    public decimal Total { get; set; }
    public string PaymentMethod { get; set; } = "";
    public string PaymentStatus { get; set; } = "";
    public string OrderStatus { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public List<OrderItemDto> Items { get; set; } = [];
}

public class OrderItemDto
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public string? ProductImage { get; set; }
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public decimal Subtotal { get; set; }
}

// Payment
public class PaymentIntentDto
{
    public string ClientSecret { get; set; } = "";
    public string PaymentIntentId { get; set; } = "";
}

// Pagination
public class PagedResult<T>
{
    public List<T> Items { get; set; } = [];
    public int Total { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}
