using Microsoft.EntityFrameworkCore;
using ZadHome.API.Data;
using ZadHome.API.DTOs;
using ZadHome.API.Models;
using Stripe;
using IOFile = System.IO.File;
using MyProduct = ZadHome.API.Models.Product;

namespace ZadHome.API.Services;

// ─── PRODUCT SERVICE ───────────────────────────────────────────────────────
public interface IProductService
{
    Task<PagedResult<ProductListDto>> GetProductsAsync(ProductFilterDto filter);
    Task<ProductDetailDto?> GetBySlugAsync(string slug);
    Task<ProductDetailDto> CreateAsync(CreateProductDto dto);
    Task<ProductDetailDto> UpdateAsync(int id, CreateProductDto dto);
    Task DeleteAsync(int id);
    Task<List<CategoryDto>> GetCategoriesAsync();
}

public class ProductService : IProductService
{
    private readonly AppDbContext _db;
    public ProductService(AppDbContext db) => _db = db;

    public async Task<PagedResult<ProductListDto>> GetProductsAsync(ProductFilterDto f)
    {
        var q = _db.Products
            .Include(p => p.Images)
            .Include(p => p.Category)
            .Where(p => p.IsActive);

        if (f.CategorySlug != null)
            q = q.Where(p => p.Category!.Slug == f.CategorySlug);

        if (f.MinPrice.HasValue) q = q.Where(p => p.Price >= f.MinPrice);
        if (f.MaxPrice.HasValue) q = q.Where(p => p.Price <= f.MaxPrice);
        if (f.IsFeatured.HasValue) q = q.Where(p => p.IsFeatured == f.IsFeatured);

        if (!string.IsNullOrWhiteSpace(f.Search))
        {
            var s = f.Search.ToLower();
            q = q.Where(p => p.NameAr.Contains(s) || p.NameEn.ToLower().Contains(s));
        }

        q = f.SortBy switch
        {
            "price_asc" => q.OrderBy(p => p.Price),
            "price_desc" => q.OrderByDescending(p => p.Price),
            "rating" => q.OrderByDescending(p => p.Rating),
            "newest" => q.OrderByDescending(p => p.CreatedAt),
            _ => q.OrderByDescending(p => p.IsFeatured).ThenByDescending(p => p.CreatedAt)
        };

        var total = await q.CountAsync();
        var page = f.Page < 1 ? 1 : f.Page;
        var size = f.PageSize < 1 ? 12 : Math.Min(f.PageSize, 48);

        var items = await q.Skip((page - 1) * size).Take(size)
            .Select(p => new ProductListDto
            {
                Id = p.Id,
                NameAr = p.NameAr,
                NameEn = p.NameEn,
                Slug = p.Slug,
                Price = p.Price,
                OldPrice = p.OldPrice,
                Badge = p.Badge,
                Rating = p.Rating,
                ReviewsCount = p.ReviewsCount,
                CategoryNameAr = p.Category!.NameAr,
                CategorySlug = p.Category.Slug,
                Stock = p.Stock,
                IsFeatured = p.IsFeatured,
                PrimaryImage = p.Images.Where(i => i.IsPrimary).Select(i => i.ImageUrl).FirstOrDefault()
                               ?? p.Images.Select(i => i.ImageUrl).FirstOrDefault()
            })
            .ToListAsync();

        return new PagedResult<ProductListDto> { Items = items, Total = total, Page = page, PageSize = size };
    }

    public async Task<ProductDetailDto?> GetBySlugAsync(string slug)
    {
        var p = await _db.Products
            .Include(x => x.Images)
            .Include(x => x.Category)
            .Include(x => x.Reviews.Where(r => r.IsApproved))
                .ThenInclude(r => r.User)
            .FirstOrDefaultAsync(x => x.Slug == slug && x.IsActive);

        if (p == null) return null;

        return new ProductDetailDto
        {
            Id = p.Id,
            NameAr = p.NameAr,
            NameEn = p.NameEn,
            Slug = p.Slug,
            DescriptionAr = p.DescriptionAr,
            DescriptionEn = p.DescriptionEn,
            Price = p.Price,
            OldPrice = p.OldPrice,
            Badge = p.Badge,
            Stock = p.Stock,
            Sku = p.Sku,
            Material = p.Material,
            Dimensions = p.Dimensions,
            Color = p.Color,
            Weight = p.Weight,
            Rating = p.Rating,
            ReviewsCount = p.ReviewsCount,
            IsFeatured = p.IsFeatured,
            CategoryNameAr = p.Category!.NameAr,
            CategorySlug = p.Category.Slug,
            Images = p.Images.OrderBy(i => i.SortOrder).Select(i => i.ImageUrl).ToList(),
            Reviews = p.Reviews.Select(r => new ReviewDto
            {
                Id = r.Id,
                Rating = r.Rating,
                Comment = r.Comment,
                UserName = r.User!.FullName,
                CreatedAt = r.CreatedAt
            }).ToList()
        };
    }

    public async Task<ProductDetailDto> CreateAsync(CreateProductDto dto)
    {
        var slug = GenerateSlug(dto.NameEn);
        while (await _db.Products.AnyAsync(p => p.Slug == slug))
            slug += "-" + Guid.NewGuid().ToString("N")[..4];

        var p = new MyProduct
        {
            NameAr = dto.NameAr,
            NameEn = dto.NameEn,
            Slug = slug,
            DescriptionAr = dto.DescriptionAr,
            DescriptionEn = dto.DescriptionEn,
            CategoryId = dto.CategoryId,
            Price = dto.Price,
            OldPrice = dto.OldPrice,
            Stock = dto.Stock,
            Sku = dto.Sku,
            Badge = dto.Badge ?? "",
            IsActive = dto.IsActive,
            IsFeatured = dto.IsFeatured,
            Material = dto.Material,
            Dimensions = dto.Dimensions,
            Color = dto.Color,
            Weight = dto.Weight
        };

        foreach (var (url, idx) in dto.ImageUrls.Select((u, i) => (u, i)))
            p.Images.Add(new ProductImage { ImageUrl = url, IsPrimary = idx == 0, SortOrder = idx });

        _db.Products.Add(p);
        await _db.SaveChangesAsync();
        return (await GetBySlugAsync(p.Slug))!;
    }

    public async Task<ProductDetailDto> UpdateAsync(int id, CreateProductDto dto)
    {
        var p = await _db.Products.Include(x => x.Images).FirstOrDefaultAsync(x => x.Id == id)
            ?? throw new AppException("المنتج غير موجود", 404);

        p.NameAr = dto.NameAr;
        p.NameEn = dto.NameEn;
        p.DescriptionAr = dto.DescriptionAr;
        p.DescriptionEn = dto.DescriptionEn;
        p.CategoryId = dto.CategoryId;
        p.Price = dto.Price;
        p.OldPrice = dto.OldPrice;
        p.Stock = dto.Stock;
        p.Sku = dto.Sku;
        p.Badge = dto.Badge ?? "";
        p.IsActive = dto.IsActive;
        p.IsFeatured = dto.IsFeatured;
        p.Material = dto.Material;
        p.Dimensions = dto.Dimensions;
        p.Color = dto.Color;
        p.Weight = dto.Weight;
        p.UpdatedAt = DateTime.UtcNow;

        if (dto.ImageUrls.Any())
        {
            _db.ProductImages.RemoveRange(p.Images);
            foreach (var (url, idx) in dto.ImageUrls.Select((u, i) => (u, i)))
                p.Images.Add(new ProductImage { ImageUrl = url, IsPrimary = idx == 0, SortOrder = idx });
        }

        await _db.SaveChangesAsync();
        return (await GetBySlugAsync(p.Slug))!;
    }

    public async Task DeleteAsync(int id)
    {
        var p = await _db.Products.FindAsync(id) ?? throw new AppException("المنتج غير موجود", 404);
        p.IsActive = false;
        await _db.SaveChangesAsync();
    }

    public async Task<List<CategoryDto>> GetCategoriesAsync() =>
        await _db.Categories.Where(c => c.IsActive).OrderBy(c => c.SortOrder)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                NameAr = c.NameAr,
                NameEn = c.NameEn,
                Slug = c.Slug,
                Icon = c.Icon,
                ImageUrl = c.ImageUrl,
                ProductCount = c.Products.Count(p => p.IsActive)
            }).ToListAsync();

    private static string GenerateSlug(string text) =>
        System.Text.RegularExpressions.Regex.Replace(
            text.ToLower().Trim().Replace(" ", "-"), @"[^a-z0-9\-]", ""
        );
}

// ─── ORDER SERVICE ──────────────────────────────────────────────────────────
public interface IOrderService
{
    Task<OrderResponseDto> CreateOrderAsync(CreateOrderDto dto, int? userId);
    Task<OrderResponseDto?> GetOrderAsync(string orderNumber);
    Task<PagedResult<OrderResponseDto>> GetOrdersAsync(int page, int size, string? status);
    Task<bool> UpdateStatusAsync(int id, string status);
    Task<bool> DeleteOrderAsync(int id);
}

public class OrderService : IOrderService
{
    private readonly AppDbContext _db;
    public OrderService(AppDbContext db) => _db = db;

    public async Task<OrderResponseDto> CreateOrderAsync(CreateOrderDto dto, int? userId)
    {
        foreach (var item in dto.Items)
        {
            var p = await _db.Products.FindAsync(item.ProductId)
                ?? throw new AppException($"المنتج {item.ProductId} غير موجود", 404);
            if (p.Stock < item.Quantity)
                throw new AppException($"المخزون غير كافٍ للمنتج: {p.NameAr}", 400);
        }

        var orderNumber = GenerateOrderNumber();
        decimal subtotal = 0;

        var order = new Order
        {
            OrderNumber = orderNumber,
            UserId = userId,
            FullName = dto.FullName,
            Email = dto.Email,
            Phone = dto.Phone,
            Address = dto.Address,
            City = dto.City,
            Governorate = dto.Governorate,
            Notes = dto.Notes,
            PaymentMethod = dto.PaymentMethod,
        };

        foreach (var item in dto.Items)
        {
            var p = await _db.Products.Include(x => x.Images).FirstAsync(x => x.Id == item.ProductId);
            var itemSubtotal = p.Price * item.Quantity;
            subtotal += itemSubtotal;

            order.Items.Add(new OrderItem
            {
                ProductId = p.Id,
                ProductName = p.NameAr,
                ProductImage = p.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl,
                Price = p.Price,
                Quantity = item.Quantity,
                Subtotal = itemSubtotal
            });

            p.Stock -= item.Quantity;
        }

        decimal shipping = subtotal >= 5000 ? 0 : 100;
        order.Subtotal = subtotal;
        order.Shipping = shipping;
        order.Total = subtotal + shipping;

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return MapOrder(order);
    }

    public async Task<OrderResponseDto?> GetOrderAsync(string orderNumber)
    {
        var o = await _db.Orders.Include(x => x.Items).FirstOrDefaultAsync(x => x.OrderNumber == orderNumber);
        return o == null ? null : MapOrder(o);
    }

    public async Task<PagedResult<OrderResponseDto>> GetOrdersAsync(int page, int size, string? status)
    {
        var q = _db.Orders.Include(o => o.Items).AsQueryable();
        if (status != null) q = q.Where(o => o.OrderStatus == status);
        var total = await q.CountAsync();
        var items = await q.OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * size).Take(size).ToListAsync();
        return new PagedResult<OrderResponseDto>
        {
            Items = items.Select(MapOrder).ToList(),
            Total = total,
            Page = page,
            PageSize = size
        };
    }

    public async Task<bool> UpdateStatusAsync(int id, string status)
    {
        var o = await _db.Orders.FindAsync(id);
        if (o == null) return false;
        o.OrderStatus = status;
        o.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteOrderAsync(int id)
    {
        var o = await _db.Orders.FindAsync(id);
        if (o == null) return false;
        _db.Orders.Remove(o);
        await _db.SaveChangesAsync();
        return true;
    }

    private static OrderResponseDto MapOrder(Order o) => new()
    {
        Id = o.Id,
        OrderNumber = o.OrderNumber,
        FullName = o.FullName,
        Email = o.Email,
        Phone = o.Phone,
        Address = o.Address,
        City = o.City,
        Governorate = o.Governorate,
        Notes = o.Notes,
        Subtotal = o.Subtotal,
        Shipping = o.Shipping,
        Discount = o.Discount,
        Total = o.Total,
        PaymentMethod = o.PaymentMethod,
        PaymentStatus = o.PaymentStatus,
        OrderStatus = o.OrderStatus,
        CreatedAt = o.CreatedAt,
        Items = o.Items.Select(i => new OrderItemDto
        {
            ProductId = i.ProductId,
            ProductName = i.ProductName,
            ProductImage = i.ProductImage,
            Price = i.Price,
            Quantity = i.Quantity,
            Subtotal = i.Subtotal
        }).ToList()
    };

    private static string GenerateOrderNumber() =>
        "ZH-" + DateTime.UtcNow.ToString("yyyyMMdd") + "-" + new Random().Next(1000, 9999);
}

// ─── PAYMENT SERVICE ────────────────────────────────────────────────────────
public interface IPaymentService
{
    Task<PaymentIntentDto> CreatePaymentIntentAsync(decimal amount, string orderNumber);
    Task<bool> ConfirmPaymentAsync(string paymentIntentId);
}

public class PaymentService : IPaymentService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public PaymentService(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
        StripeConfiguration.ApiKey = config["Stripe:SecretKey"];
    }

    public async Task<PaymentIntentDto> CreatePaymentIntentAsync(decimal amount, string orderNumber)
    {
        var service = new PaymentIntentService();
        var intent = await service.CreateAsync(new PaymentIntentCreateOptions
        {
            Amount = (long)(amount * 100),
            Currency = "egp",
            Metadata = new Dictionary<string, string> { { "orderNumber", orderNumber } },
            AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions { Enabled = true }
        });

        var order = await _db.Orders.FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);
        if (order != null)
        {
            order.PaymentIntentId = intent.Id;
            await _db.SaveChangesAsync();
        }

        return new PaymentIntentDto { ClientSecret = intent.ClientSecret, PaymentIntentId = intent.Id };
    }

    public async Task<bool> ConfirmPaymentAsync(string paymentIntentId)
    {
        var order = await _db.Orders.FirstOrDefaultAsync(o => o.PaymentIntentId == paymentIntentId);
        if (order == null) return false;
        order.PaymentStatus = "paid";
        order.OrderStatus = "confirmed";
        order.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }
}

// ─── FILE SERVICE ───────────────────────────────────────────────────────────
public interface IFileService
{
    Task<string> SaveImageAsync(IFormFile file, string folder);
    void DeleteImage(string path);
}

public class FileService : IFileService
{
    private readonly IWebHostEnvironment _env;
    public FileService(IWebHostEnvironment env) => _env = env;

    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp" };
    private const long MaxSize = 5 * 1024 * 1024; // 5MB

    public async Task<string> SaveImageAsync(IFormFile file, string folder)
    {
        if (file.Length > MaxSize) throw new AppException("حجم الصورة يتجاوز 5MB", 400);
        var ext = Path.GetExtension(file.FileName).ToLower();
        if (!AllowedExtensions.Contains(ext)) throw new AppException("نوع الملف غير مسموح", 400);

        var uploadPath = Path.Combine(_env.WebRootPath, "uploads", folder);
        Directory.CreateDirectory(uploadPath);

        var fileName = Guid.NewGuid().ToString("N") + ext;
        var fullPath = Path.Combine(uploadPath, fileName);

        await using var stream = IOFile.Create(fullPath);
        await file.CopyToAsync(stream);
        return $"/uploads/{folder}/{fileName}";
    }

    public void DeleteImage(string path)
    {
        if (string.IsNullOrEmpty(path)) return;
        var fullPath = Path.Combine(_env.WebRootPath, path.TrimStart('/'));
        if (IOFile.Exists(fullPath)) IOFile.Delete(fullPath);
    }
}