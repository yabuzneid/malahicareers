using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MalahiCareers.API.Data;
using MalahiCareers.API.DTOs;
using MalahiCareers.API.Models;
using MalahiCareers.API.Services;

namespace MalahiCareers.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AppDbContext db, JwtService jwt, IEmailService emailService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await db.AdminUsers.FirstOrDefaultAsync(u => u.Email == dto.Email.ToLower());
        if (user == null || !user.IsActive)
            return Unauthorized(new { message = "Invalid credentials." });

        if (user.LockoutEnd.HasValue && user.LockoutEnd > DateTime.UtcNow)
            return Unauthorized(new { message = $"Account locked. Try again after {user.LockoutEnd:HH:mm} UTC." });

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            user.FailedLoginAttempts++;
            if (user.FailedLoginAttempts >= 5)
            {
                user.LockoutEnd = DateTime.UtcNow.AddMinutes(15);
                user.FailedLoginAttempts = 0;
            }
            await db.SaveChangesAsync();
            return Unauthorized(new { message = "Invalid credentials." });
        }

        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;
        await db.SaveChangesAsync();

        return Ok(new LoginResponseDto { Token = jwt.GenerateToken(user), Name = user.Name, Role = user.Role, Email = user.Email });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto)
    {
        var user = await db.AdminUsers.FirstOrDefaultAsync(u => u.Email == dto.Email.ToLower());
        if (user != null)
        {
            user.PasswordResetToken = Guid.NewGuid().ToString();
            user.PasswordResetTokenExpiry = DateTime.UtcNow.AddHours(1);
            await db.SaveChangesAsync();
            // In production, send email with reset link
        }
        return Ok(new { message = "If that email exists, a reset link has been sent." });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordDto dto)
    {
        var user = await db.AdminUsers.FirstOrDefaultAsync(u =>
            u.Email == dto.Email.ToLower() &&
            u.PasswordResetToken == dto.Token &&
            u.PasswordResetTokenExpiry > DateTime.UtcNow);
        if (user == null) return BadRequest(new { message = "Invalid or expired reset token." });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        user.PasswordResetToken = null;
        user.PasswordResetTokenExpiry = null;
        await db.SaveChangesAsync();
        return Ok(new { message = "Password has been reset." });
    }

    [HttpGet("me"), Authorize]
    public IActionResult Me() => Ok(new
    {
        id = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value,
        name = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value,
        email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value,
        role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value,
    });
}
