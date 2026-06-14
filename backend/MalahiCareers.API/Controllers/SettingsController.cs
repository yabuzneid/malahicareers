using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MalahiCareers.API.Data;
using MalahiCareers.API.DTOs;
using MalahiCareers.API.Models;

namespace MalahiCareers.API.Controllers;

[ApiController]
[Route("api/settings")]
public class SettingsController(AppDbContext db) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    // ---- Branches ----
    [HttpGet("branches")]
    public async Task<IActionResult> GetBranches([FromQuery] bool activeOnly = false)
    {
        var q = db.Branches.AsQueryable();
        if (activeOnly) q = q.Where(b => b.IsActive);
        return Ok(await q.Select(b => new LookupItemDto { Id = b.Id, NameEn = b.NameEn, NameAr = b.NameAr, IsActive = b.IsActive }).ToListAsync());
    }

    [HttpPost("branches"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> CreateBranch(CreateLookupDto dto)
    {
        var item = new Branch { NameEn = dto.NameEn, NameAr = dto.NameAr };
        db.Branches.Add(item);
        await db.SaveChangesAsync();
        db.AuditLogs.Add(new AuditLog { EntityType = "Branch", EntityId = item.Id.ToString(), AdminUserId = UserId, Action = "BranchCreated", NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync();
        return Ok(new LookupItemDto { Id = item.Id, NameEn = item.NameEn, NameAr = item.NameAr, IsActive = item.IsActive });
    }

    [HttpPatch("branches/{id}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateBranch(int id, CreateLookupDto dto)
    {
        var item = await db.Branches.FindAsync(id);
        if (item == null) return NotFound();
        var old = $"{item.NameEn} / {item.NameAr}";
        item.NameEn = dto.NameEn; item.NameAr = dto.NameAr;
        db.AuditLogs.Add(new AuditLog { EntityType = "Branch", EntityId = id.ToString(), AdminUserId = UserId, Action = "BranchUpdated", OldValue = old, NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("branches/{id}/toggle"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> ToggleBranch(int id)
    {
        var item = await db.Branches.FindAsync(id);
        if (item == null) return NotFound();
        item.IsActive = !item.IsActive;
        db.AuditLogs.Add(new AuditLog { EntityType = "Branch", EntityId = id.ToString(), AdminUserId = UserId, Action = "BranchToggled", NewValue = item.IsActive ? "Active" : "Inactive" });
        await db.SaveChangesAsync();
        return NoContent();
    }

    // ---- Specialities ----
    [HttpGet("specialities")]
    public async Task<IActionResult> GetSpecialities([FromQuery] bool activeOnly = false)
    {
        var q = db.Specialities.AsQueryable();
        if (activeOnly) q = q.Where(s => s.IsActive);
        return Ok(await q.Select(s => new LookupItemDto { Id = s.Id, NameEn = s.NameEn, NameAr = s.NameAr, IsActive = s.IsActive }).ToListAsync());
    }

    [HttpPost("specialities"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> CreateSpeciality(CreateLookupDto dto)
    {
        var item = new Speciality { NameEn = dto.NameEn, NameAr = dto.NameAr };
        db.Specialities.Add(item); await db.SaveChangesAsync();
        db.AuditLogs.Add(new AuditLog { EntityType = "Speciality", EntityId = item.Id.ToString(), AdminUserId = UserId, Action = "SpecialityCreated", NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync();
        return Ok(new LookupItemDto { Id = item.Id, NameEn = item.NameEn, NameAr = item.NameAr, IsActive = item.IsActive });
    }

    [HttpPatch("specialities/{id}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateSpeciality(int id, CreateLookupDto dto)
    {
        var item = await db.Specialities.FindAsync(id);
        if (item == null) return NotFound();
        var old = $"{item.NameEn} / {item.NameAr}";
        item.NameEn = dto.NameEn; item.NameAr = dto.NameAr;
        db.AuditLogs.Add(new AuditLog { EntityType = "Speciality", EntityId = id.ToString(), AdminUserId = UserId, Action = "SpecialityUpdated", OldValue = old, NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync(); return NoContent();
    }

    [HttpPatch("specialities/{id}/toggle"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> ToggleSpeciality(int id)
    {
        var item = await db.Specialities.FindAsync(id);
        if (item == null) return NotFound();
        item.IsActive = !item.IsActive;
        db.AuditLogs.Add(new AuditLog { EntityType = "Speciality", EntityId = id.ToString(), AdminUserId = UserId, Action = "SpecialityToggled", NewValue = item.IsActive ? "Active" : "Inactive" });
        await db.SaveChangesAsync(); return NoContent();
    }

    // ---- Professions ----
    [HttpGet("professions")]
    public async Task<IActionResult> GetProfessions([FromQuery] bool activeOnly = false)
    {
        var q = db.Professions.AsQueryable();
        if (activeOnly) q = q.Where(p => p.IsActive);
        return Ok(await q.Select(p => new LookupItemDto { Id = p.Id, NameEn = p.NameEn, NameAr = p.NameAr, IsActive = p.IsActive }).ToListAsync());
    }

    [HttpPost("professions"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> CreateProfession(CreateLookupDto dto)
    {
        var item = new Profession { NameEn = dto.NameEn, NameAr = dto.NameAr };
        db.Professions.Add(item); await db.SaveChangesAsync();
        db.AuditLogs.Add(new AuditLog { EntityType = "Profession", EntityId = item.Id.ToString(), AdminUserId = UserId, Action = "ProfessionCreated", NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync();
        return Ok(new LookupItemDto { Id = item.Id, NameEn = item.NameEn, NameAr = item.NameAr, IsActive = item.IsActive });
    }

    [HttpPatch("professions/{id}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateProfession(int id, CreateLookupDto dto)
    {
        var item = await db.Professions.FindAsync(id);
        if (item == null) return NotFound();
        var old = $"{item.NameEn} / {item.NameAr}";
        item.NameEn = dto.NameEn; item.NameAr = dto.NameAr;
        db.AuditLogs.Add(new AuditLog { EntityType = "Profession", EntityId = id.ToString(), AdminUserId = UserId, Action = "ProfessionUpdated", OldValue = old, NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync(); return NoContent();
    }

    [HttpPatch("professions/{id}/toggle"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> ToggleProfession(int id)
    {
        var item = await db.Professions.FindAsync(id);
        if (item == null) return NotFound();
        item.IsActive = !item.IsActive;
        db.AuditLogs.Add(new AuditLog { EntityType = "Profession", EntityId = id.ToString(), AdminUserId = UserId, Action = "ProfessionToggled", NewValue = item.IsActive ? "Active" : "Inactive" });
        await db.SaveChangesAsync(); return NoContent();
    }

    // ---- Nationalities ----
    [HttpGet("nationalities")]
    public async Task<IActionResult> GetNationalities([FromQuery] bool activeOnly = false)
    {
        var q = db.Nationalities.AsQueryable();
        if (activeOnly) q = q.Where(n => n.IsActive);
        return Ok(await q.Select(n => new LookupItemDto { Id = n.Id, NameEn = n.NameEn, NameAr = n.NameAr, IsActive = n.IsActive }).ToListAsync());
    }

    [HttpPost("nationalities"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> CreateNationality(CreateLookupDto dto)
    {
        var item = new Nationality { NameEn = dto.NameEn, NameAr = dto.NameAr };
        db.Nationalities.Add(item); await db.SaveChangesAsync();
        db.AuditLogs.Add(new AuditLog { EntityType = "Nationality", EntityId = item.Id.ToString(), AdminUserId = UserId, Action = "NationalityCreated", NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync();
        return Ok(new LookupItemDto { Id = item.Id, NameEn = item.NameEn, NameAr = item.NameAr, IsActive = item.IsActive });
    }

    [HttpPatch("nationalities/{id}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateNationality(int id, CreateLookupDto dto)
    {
        var item = await db.Nationalities.FindAsync(id);
        if (item == null) return NotFound();
        var old = $"{item.NameEn} / {item.NameAr}";
        item.NameEn = dto.NameEn; item.NameAr = dto.NameAr;
        db.AuditLogs.Add(new AuditLog { EntityType = "Nationality", EntityId = id.ToString(), AdminUserId = UserId, Action = "NationalityUpdated", OldValue = old, NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync(); return NoContent();
    }

    [HttpPatch("nationalities/{id}/toggle"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> ToggleNationality(int id)
    {
        var item = await db.Nationalities.FindAsync(id);
        if (item == null) return NotFound();
        item.IsActive = !item.IsActive;
        db.AuditLogs.Add(new AuditLog { EntityType = "Nationality", EntityId = id.ToString(), AdminUserId = UserId, Action = "NationalityToggled", NewValue = item.IsActive ? "Active" : "Inactive" });
        await db.SaveChangesAsync(); return NoContent();
    }

    // ---- Statuses ----
    [HttpGet("statuses")]
    public async Task<IActionResult> GetStatuses()
        => Ok(await db.ApplicationStatuses.Select(s => new StatusDto { Id = s.Id, NameEn = s.NameEn, NameAr = s.NameAr, BadgeColor = s.BadgeColor, IsActive = s.IsActive }).ToListAsync());

    [HttpPost("statuses"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> CreateStatus(CreateStatusDto dto)
    {
        var item = new ApplicationStatus { NameEn = dto.NameEn, NameAr = dto.NameAr, BadgeColor = dto.BadgeColor };
        db.ApplicationStatuses.Add(item); await db.SaveChangesAsync();
        db.AuditLogs.Add(new AuditLog { EntityType = "Status", EntityId = item.Id.ToString(), AdminUserId = UserId, Action = "StatusCreated", NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync();
        return Ok(new StatusDto { Id = item.Id, NameEn = item.NameEn, NameAr = item.NameAr, BadgeColor = item.BadgeColor, IsActive = item.IsActive });
    }

    [HttpPatch("statuses/{id}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateStatus(int id, CreateStatusDto dto)
    {
        var item = await db.ApplicationStatuses.FindAsync(id);
        if (item == null) return NotFound();
        var old = $"{item.NameEn} / {item.NameAr}";
        item.NameEn = dto.NameEn; item.NameAr = dto.NameAr; item.BadgeColor = dto.BadgeColor;
        db.AuditLogs.Add(new AuditLog { EntityType = "Status", EntityId = id.ToString(), AdminUserId = UserId, Action = "StatusUpdated", OldValue = old, NewValue = $"{item.NameEn} / {item.NameAr}" });
        await db.SaveChangesAsync(); return NoContent();
    }

    [HttpPatch("statuses/{id}/toggle"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> ToggleStatus(int id)
    {
        var item = await db.ApplicationStatuses.FindAsync(id);
        if (item == null) return NotFound();
        item.IsActive = !item.IsActive;
        db.AuditLogs.Add(new AuditLog { EntityType = "Status", EntityId = id.ToString(), AdminUserId = UserId, Action = "StatusToggled", NewValue = item.IsActive ? "Active" : "Inactive" });
        await db.SaveChangesAsync(); return NoContent();
    }

    // ---- Email Templates ----
    [HttpGet("email-templates"), Authorize]
    public async Task<IActionResult> GetEmailTemplates()
        => Ok(await db.EmailTemplates.Select(t => new EmailTemplateDto { Id = t.Id, Key = t.Key, Language = t.Language, Subject = t.Subject, Body = t.Body }).ToListAsync());

    [HttpPatch("email-templates/{id}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateEmailTemplate(int id, EmailTemplateDto dto)
    {
        var item = await db.EmailTemplates.FindAsync(id);
        if (item == null) return NotFound();
        var oldSubject = item.Subject;
        item.Subject = dto.Subject; item.Body = dto.Body;
        db.AuditLogs.Add(new AuditLog { EntityType = "EmailTemplate", EntityId = id.ToString(), AdminUserId = UserId, Action = "EmailTemplateUpdated", OldValue = oldSubject, NewValue = item.Subject });
        await db.SaveChangesAsync(); return NoContent();
    }

    // ---- System Settings ----
    [HttpGet("system"), Authorize]
    public async Task<IActionResult> GetSystemSettings()
        => Ok(await db.SystemSettings
            .Select(s => new SystemSettingDto { Key = s.Key, Value = s.Value, Description = s.Description })
            .ToListAsync());

    [HttpPatch("system/{key}"), Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> UpdateSystemSetting(string key, UpdateSystemSettingDto dto)
    {
        var item = await db.SystemSettings.FindAsync(key);
        if (item == null) return NotFound();
        var oldValue = item.Value;
        item.Value = dto.Value.Trim();
        db.AuditLogs.Add(new AuditLog { EntityType = "SystemSetting", EntityId = key, AdminUserId = UserId, Action = "SystemSettingUpdated", OldValue = oldValue, NewValue = item.Value });
        await db.SaveChangesAsync();
        return NoContent();
    }
}
