using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using BCrypt.Net;
using ZadHome.API.Data;
using ZadHome.API.DTOs;
using ZadHome.API.Models;

namespace ZadHome.API.Services;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<AuthResponseDto> GoogleLoginAsync(string googleToken);
    Task<AuthResponseDto> RefreshTokenAsync(string refreshToken);
    Task RevokeTokenAsync(int userId);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly IGoogleAuthService _google;

    public AuthService(AppDbContext db, IConfiguration config, IGoogleAuthService google)
    {
        _db = db;
        _config = config;
        _google = google;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Email == dto.Email.ToLower()))
            throw new AppException("البريد الإلكتروني مسجل مسبقاً", 409);

        var user = new User
        {
            FullName = dto.FullName.Trim(),
            Email = dto.Email.ToLower().Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password, workFactor: 12),
            Phone = dto.Phone,
            EmailVerified = false
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return await GenerateAuthResponse(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email.ToLower())
            ?? throw new AppException("البريد الإلكتروني أو كلمة المرور غير صحيحة", 401);

        if (user.PasswordHash == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new AppException("البريد الإلكتروني أو كلمة المرور غير صحيحة", 401);

        return await GenerateAuthResponse(user);
    }

    public async Task<AuthResponseDto> GoogleLoginAsync(string googleToken)
    {
        var payload = await _google.VerifyTokenAsync(googleToken)
            ?? throw new AppException("رمز Google غير صالح", 401);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.GoogleId == payload.Sub || u.Email == payload.Email);

        if (user == null)
        {
            user = new User
            {
                FullName = payload.Name,
                Email = payload.Email.ToLower(),
                GoogleId = payload.Sub,
                AvatarUrl = payload.Picture,
                EmailVerified = true
            };
            _db.Users.Add(user);
        }
        else
        {
            user.GoogleId = payload.Sub;
            user.AvatarUrl ??= payload.Picture;
        }

        await _db.SaveChangesAsync();
        return await GenerateAuthResponse(user);
    }

    public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.RefreshToken == refreshToken)
            ?? throw new AppException("رمز التحديث غير صالح", 401);

        return await GenerateAuthResponse(user);
    }

    public async Task RevokeTokenAsync(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user != null) { user.RefreshToken = null; await _db.SaveChangesAsync(); }
    }

    private async Task<AuthResponseDto> GenerateAuthResponse(User user)
    {
        var accessToken = GenerateJwt(user);
        var refreshToken = GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            User = new UserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                Phone = user.Phone,
                AvatarUrl = user.AvatarUrl
            }
        };
    }

    private string GenerateJwt(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(double.Parse(_config["Jwt:ExpiryMinutes"]!)),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRefreshToken()
    {
        var bytes = new byte[64];
        RandomNumberGenerator.Fill(bytes);
        return Convert.ToBase64String(bytes);
    }
}

// Google Token Verifier
public interface IGoogleAuthService
{
    Task<GooglePayload?> VerifyTokenAsync(string token);
}

public class GoogleAuthService : IGoogleAuthService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;

    public GoogleAuthService(HttpClient http, IConfiguration config)
    {
        _http = http;
        _config = config;
    }

    public async Task<GooglePayload?> VerifyTokenAsync(string token)
    {
        var resp = await _http.GetFromJsonAsync<GooglePayload>(
            $"https://oauth2.googleapis.com/tokeninfo?id_token={token}"
        );
        if (resp == null || resp.Aud != _config["Google:ClientId"]) return null;
        return resp;
    }
}

public class GooglePayload
{
    public string Sub { get; set; } = "";
    public string Email { get; set; } = "";
    public string Name { get; set; } = "";
    public string Picture { get; set; } = "";
    public string Aud { get; set; } = "";
}

public class AppException : Exception
{
    public int StatusCode { get; }
    public AppException(string message, int statusCode = 400) : base(message)
    {
        StatusCode = statusCode;
    }
}
