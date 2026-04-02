using Microsoft.Extensions.Caching.Memory;
using ZadHome.API.Services;

namespace ZadHome.API.Middleware;

// ─── EXCEPTION MIDDLEWARE ────────────────────────────────────────────────────
public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext ctx)
    {
        try
        {
            await _next(ctx);
        }
        catch (AppException ex)
        {
            ctx.Response.StatusCode = ex.StatusCode;
            ctx.Response.ContentType = "application/json";
            await ctx.Response.WriteAsJsonAsync(new { message = ex.Message, statusCode = ex.StatusCode });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception");
            ctx.Response.StatusCode = 500;
            ctx.Response.ContentType = "application/json";
            await ctx.Response.WriteAsJsonAsync(new { message = "حدث خطأ في السيرفر", statusCode = 500 });
        }
    }
}

// ─── RATE LIMIT MIDDLEWARE ───────────────────────────────────────────────────
public class RateLimitMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IMemoryCache _cache;
    private static readonly Dictionary<string, (int limit, TimeSpan window)> _rules = new()
    {
        { "/api/auth/login", (5, TimeSpan.FromMinutes(15)) },
        { "/api/auth/register", (3, TimeSpan.FromMinutes(60)) },
        { "/api/orders", (10, TimeSpan.FromMinutes(5)) },
    };

    public RateLimitMiddleware(RequestDelegate next, IMemoryCache cache)
    {
        _next = next;
        _cache = cache;
    }

    public async Task InvokeAsync(HttpContext ctx)
    {
        var path = ctx.Request.Path.ToString().ToLower();
        var ip = ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        foreach (var rule in _rules)
        {
            if (!path.StartsWith(rule.Key)) continue;
            var key = $"rl_{rule.Key}_{ip}";
            var count = _cache.GetOrCreate(key, entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = rule.Value.window;
                return 0;
            });
            count++;
            _cache.Set(key, count, rule.Value.window);

            if (count > rule.Value.limit)
            {
                ctx.Response.StatusCode = 429;
                ctx.Response.ContentType = "application/json";
                await ctx.Response.WriteAsJsonAsync(new { message = "طلبات كثيرة جداً، حاول بعد قليل", statusCode = 429 });
                return;
            }
        }

        await _next(ctx);
    }
}

// ─── SECURITY HEADERS MIDDLEWARE ─────────────────────────────────────────────
public class SecurityHeadersMiddleware
{
    private readonly RequestDelegate _next;
    public SecurityHeadersMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext ctx)
    {
        ctx.Response.Headers["X-Content-Type-Options"] = "nosniff";
        ctx.Response.Headers["X-Frame-Options"] = "DENY";
        ctx.Response.Headers["X-XSS-Protection"] = "1; mode=block";
        ctx.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        ctx.Response.Headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()";
        ctx.Response.Headers["Content-Security-Policy"] =
            "default-src 'self'; script-src 'self' 'unsafe-inline' https://js.stripe.com; " +
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
            "font-src 'self' https://fonts.gstatic.com; " +
            "img-src 'self' data: https:; connect-src 'self' https://api.stripe.com https://accounts.google.com";
        await _next(ctx);
    }
}
