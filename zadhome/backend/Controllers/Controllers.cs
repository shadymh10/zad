using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using ZadHome.API.Data;
using ZadHome.API.DTOs;
using ZadHome.API.Models;
using ZadHome.API.Services;

namespace ZadHome.API.Controllers;

// ─── AUTH ────────────────────────────────────────────────────────────────────
[ApiController, Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _auth.RegisterAsync(dto);
        return Ok(result);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _auth.LoginAsync(dto);
        return Ok(result);
    }

    [HttpPost("google")]
    public async Task<IActionResult> GoogleLogin([FromBody] string token)
    {
        var result = await _auth.GoogleLoginAsync(token);
        return Ok(result);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] string refreshToken)
    {
        var result = await _auth.RefreshTokenAsync(refreshToken);
        return Ok(result);
    }

    [HttpPost("logout"), Authorize]
    public async Task<IActionResult> Logout()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _auth.RevokeTokenAsync(userId);
        return Ok(new { message = "تم تسجيل الخروج بنجاح" });
    }
}

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
[ApiController, Route("api/products")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _products;
    public ProductsController(IProductService products) => _products = products;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] ProductFilterDto filter)
        => Ok(await _products.GetProductsAsync(filter));

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var p = await _products.GetBySlugAsync(slug);
        return p == null ? NotFound() : Ok(p);
    }

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
        => Ok(await _products.GetCategoriesAsync());

    [HttpPost, Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create([FromBody] CreateProductDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        return Ok(await _products.CreateAsync(dto));
    }

    [HttpPut("{id:int}"), Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateProductDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        return Ok(await _products.UpdateAsync(id, dto));
    }

    [HttpDelete("{id:int}"), Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        await _products.DeleteAsync(id);
        return Ok(new { message = "تم حذف المنتج" });
    }
}

// ─── REVIEWS ─────────────────────────────────────────────────────────────────
[ApiController, Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ReviewsController(AppDbContext db) => _db = db;

    [HttpPost("{productId:int}"), Authorize]
    public async Task<IActionResult> Add(int productId, [FromBody] AddReviewDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        if (await _db.Reviews.AnyAsync(r => r.ProductId == productId && r.UserId == userId))
            return BadRequest(new { message = "لقد أضفت تقييماً لهذا المنتج مسبقاً" });

        var review = new Review
        {
            ProductId = productId, UserId = userId,
            Rating = dto.Rating, Comment = dto.Comment, IsApproved = false
        };
        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();
        return Ok(new { message = "تم إضافة التقييم وسيظهر بعد المراجعة" });
    }

    [HttpPut("{id:int}/approve"), Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Approve(int id)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();

        r.IsApproved = true;
        var p = await _db.Products.FindAsync(r.ProductId);
        if (p != null)
        {
            var reviews = await _db.Reviews.Where(x => x.ProductId == p.Id && x.IsApproved).ToListAsync();
            p.Rating = reviews.Any() ? (decimal)reviews.Average(x => x.Rating) : 0;
            p.ReviewsCount = reviews.Count;
        }
        await _db.SaveChangesAsync();
        return Ok();
    }

    [HttpDelete("{id:int}"), Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();
        _db.Reviews.Remove(r);
        await _db.SaveChangesAsync();
        return Ok();
    }
}

// ─── ORDERS ───────────────────────────────────────────────────────────────────
[ApiController, Route("api/orders")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orders;
    private readonly IPaymentService _payment;

    public OrdersController(IOrderService orders, IPaymentService payment)
    {
        _orders = orders;
        _payment = payment;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var order = await _orders.CreateOrderAsync(dto, userId != null ? int.Parse(userId) : null);

        if (dto.PaymentMethod == "card")
        {
            var intent = await _payment.CreatePaymentIntentAsync(order.Total, order.OrderNumber);
            return Ok(new { order, paymentIntent = intent });
        }

        return Ok(new { order });
    }

    [HttpGet("{orderNumber}")]
    public async Task<IActionResult> Get(string orderNumber)
    {
        var order = await _orders.GetOrderAsync(orderNumber);
        return order == null ? NotFound() : Ok(order);
    }

    [HttpPost("confirm-payment")]
    public async Task<IActionResult> ConfirmPayment([FromBody] string paymentIntentId)
    {
        var ok = await _payment.ConfirmPaymentAsync(paymentIntentId);
        return ok ? Ok(new { message = "تم تأكيد الدفع" }) : BadRequest(new { message = "فشل تأكيد الدفع" });
    }

    [HttpGet, Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int size = 20, [FromQuery] string? status = null)
        => Ok(await _orders.GetOrdersAsync(page, size, status));

    [HttpPut("{id:int}/status"), Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var ok = await _orders.UpdateStatusAsync(id, status);
        return ok ? Ok() : NotFound();
    }

    [HttpDelete("{id:int}"), Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await _orders.DeleteOrderAsync(id);
        return ok ? Ok() : NotFound();
    }
}

// ─── UPLOAD ───────────────────────────────────────────────────────────────────
[ApiController, Route("api/upload"), Authorize(Policy = "AdminOnly")]
public class UploadController : ControllerBase
{
    private readonly IFileService _files;
    public UploadController(IFileService files) => _files = files;

    [HttpPost("product-image")]
    public async Task<IActionResult> UploadProductImage(IFormFile file)
    {
        var url = await _files.SaveImageAsync(file, "products");
        return Ok(new { url });
    }

    [HttpPost("category-image")]
    public async Task<IActionResult> UploadCategoryImage(IFormFile file)
    {
        var url = await _files.SaveImageAsync(file, "categories");
        return Ok(new { url });
    }
}

// ─── CONTACT ─────────────────────────────────────────────────────────────────
[ApiController, Route("api/contact")]
public class ContactController : ControllerBase
{
    private readonly AppDbContext _db;
    public ContactController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Send([FromBody] ContactMessageDto dto)
    {
        _db.ContactMessages.Add(new ContactMessage
        {
            Name = dto.Name, Email = dto.Email,
            Phone = dto.Phone, Subject = dto.Subject, Message = dto.Message
        });
        await _db.SaveChangesAsync();
        return Ok(new { message = "تم إرسال رسالتك بنجاح، سنتواصل معك قريباً" });
    }

    [HttpGet, Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1)
    {
        var q = _db.ContactMessages.OrderByDescending(m => m.CreatedAt);
        var total = await q.CountAsync();
        var items = await q.Skip((page - 1) * 20).Take(20).ToListAsync();
        return Ok(new { items, total });
    }
}

public record ContactMessageDto(
    [System.ComponentModel.DataAnnotations.Required] string Name,
    [System.ComponentModel.DataAnnotations.Required, System.ComponentModel.DataAnnotations.EmailAddress] string Email,
    string? Phone, string? Subject,
    [System.ComponentModel.DataAnnotations.Required] string Message
);

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
[ApiController, Route("api/admin"), Authorize(Policy = "AdminOnly")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminController(AppDbContext db) => _db = db;

    [HttpGet("stats")]
    public async Task<IActionResult> Stats()
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);

        return Ok(new
        {
            totalOrders = await _db.Orders.CountAsync(),
            monthOrders = await _db.Orders.CountAsync(o => o.CreatedAt >= monthStart),
            totalRevenue = await _db.Orders.Where(o => o.PaymentStatus == "paid").SumAsync(o => (decimal?)o.Total) ?? 0,
            monthRevenue = await _db.Orders.Where(o => o.CreatedAt >= monthStart && o.PaymentStatus == "paid").SumAsync(o => (decimal?)o.Total) ?? 0,
            totalProducts = await _db.Products.CountAsync(p => p.IsActive),
            lowStock = await _db.Products.CountAsync(p => p.IsActive && p.Stock <= 5),
            totalCustomers = await _db.Users.CountAsync(u => u.Role == "customer"),
            pendingReviews = await _db.Reviews.CountAsync(r => !r.IsApproved),
            unreadMessages = await _db.ContactMessages.CountAsync(m => !m.IsRead),
            recentOrders = await _db.Orders.OrderByDescending(o => o.CreatedAt).Take(5)
                .Select(o => new { o.Id, o.OrderNumber, o.FullName, o.Total, o.OrderStatus, o.CreatedAt }).ToListAsync()
        });
    }

    [HttpGet("users")]
    public async Task<IActionResult> Users([FromQuery] int page = 1)
    {
        var q = _db.Users.OrderByDescending(u => u.CreatedAt);
        var total = await q.CountAsync();
        var items = await q.Skip((page - 1) * 20).Take(20)
            .Select(u => new { u.Id, u.FullName, u.Email, u.Role, u.Phone, u.CreatedAt })
            .ToListAsync();
        return Ok(new { items, total });
    }

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
        => Ok(await _db.Categories.OrderBy(c => c.SortOrder).ToListAsync());

    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory([FromBody] Category cat)
    {
        _db.Categories.Add(cat);
        await _db.SaveChangesAsync();
        return Ok(cat);
    }

    [HttpPut("categories/{id:int}")]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] Category dto)
    {
        var cat = await _db.Categories.FindAsync(id);
        if (cat == null) return NotFound();
        cat.NameAr = dto.NameAr; cat.NameEn = dto.NameEn;
        cat.Icon = dto.Icon; cat.ImageUrl = dto.ImageUrl;
        cat.IsActive = dto.IsActive; cat.SortOrder = dto.SortOrder;
        await _db.SaveChangesAsync();
        return Ok(cat);
    }

    [HttpGet("reviews/pending")]
    public async Task<IActionResult> PendingReviews()
        => Ok(await _db.Reviews.Where(r => !r.IsApproved)
            .Include(r => r.User).Include(r => r.Product)
            .OrderByDescending(r => r.CreatedAt).ToListAsync());
}
