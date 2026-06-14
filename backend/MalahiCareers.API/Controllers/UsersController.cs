using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MalahiCareers.API.Data;
using MalahiCareers.API.DTOs;
using MalahiCareers.API.Models;

namespace MalahiCareers.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "SuperAdmin")]
public class UsersController(AppDbContext db) : ControllerBase
{
    private string ActorId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<IActionResult> GetAll()
        => Ok(await db.AdminUsers.Select(u => new { u.Id, u.Name, u.Email, u.Role, u.IsActive, u.CreatedAt }).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create(CreateUserDto dto)
    {
        if (await db.AdminUsers.AnyAsync(u => u.Email == dto.Email.ToLower()))
            return BadRequest(new { message = "Email already in use." });

        var user = new AdminUser
        {
            Name = dto.Name, Email = dto.Email.ToLower(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role
        };
        db.AdminUsers.Add(user);
        await db.SaveChangesAsync();

        db.AuditLogs.Add(new AuditLog
        {
            EntityType = "User", EntityId = user.Id,
            AdminUserId = ActorId, Action = "UserCreated",
            NewValue = $"{user.Name} ({user.Email}) — {user.Role}"
        });
        await db.SaveChangesAsync();

        return Ok(new { user.Id, user.Name, user.Email, user.Role });
    }

    [HttpPatch("{id}/deactivate")]
    public async Task<IActionResult> Deactivate(string id)
    {
        var user = await db.AdminUsers.FindAsync(id);
        if (user == null) return NotFound();
        user.IsActive = false;
        db.AuditLogs.Add(new AuditLog
        {
            EntityType = "User", EntityId = id,
            AdminUserId = ActorId, Action = "UserDeactivated",
            NewValue = user.Name
        });
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("{id}/activate")]
    public async Task<IActionResult> Activate(string id)
    {
        var user = await db.AdminUsers.FindAsync(id);
        if (user == null) return NotFound();
        user.IsActive = true;
        db.AuditLogs.Add(new AuditLog
        {
            EntityType = "User", EntityId = id,
            AdminUserId = ActorId, Action = "UserActivated",
            NewValue = user.Name
        });
        await db.SaveChangesAsync();
        return NoContent();
    }
}
