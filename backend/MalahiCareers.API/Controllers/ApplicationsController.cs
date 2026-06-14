using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MalahiCareers.API.Data;
using MalahiCareers.API.DTOs;
using MalahiCareers.API.Models;
using MalahiCareers.API.Services;

namespace MalahiCareers.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ApplicationsController(AppDbContext db, IEmailService emailService, PdfExportService pdfService, IConfiguration config) : ControllerBase
{
    // POST /api/applications — public submission
    [HttpPost]
    public async Task<IActionResult> Submit([FromForm] SubmitApplicationDto dto, IFormFile? cv)
    {
        // Uniqueness checks
        if (await db.Applications.AnyAsync(a => a.Email == dto.Email.ToLower()))
            return BadRequest(new { field = "email", message = "This email has already been registered." });
        if (await db.Applications.AnyAsync(a => a.Mobile == dto.Mobile))
            return BadRequest(new { field = "mobile", message = "This mobile number has already been registered." });

        // CV upload
        string? cvFileName = null, cvFilePath = null;
        if (cv != null)
        {
            if (cv.ContentType != "application/pdf" || cv.Length > 5 * 1024 * 1024)
                return BadRequest(new { field = "cv", message = "Please upload a PDF file under 5 MB." });

            var configuredPath = config["Storage:UploadPath"]?.Trim() ?? "uploads/cvs";
            var uploadsDir = Path.IsPathRooted(configuredPath)
                ? configuredPath
                : Path.Combine(Directory.GetCurrentDirectory(), configuredPath);

            Directory.CreateDirectory(uploadsDir);
            cvFileName = $"{Guid.NewGuid()}.pdf";
            cvFilePath = Path.Combine(uploadsDir, cvFileName);
            await using var stream = new FileStream(cvFilePath, FileMode.Create);
            await cv.CopyToAsync(stream);
        }

        var defaultStatus = await db.ApplicationStatuses.FirstAsync(s => s.NameEn == "Waiting");
        var refNumber = $"MAL-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..6].ToUpper()}";

        var app = new Application
        {
            ReferenceNumber = refNumber,
            FirstName = dto.FirstName,
            FatherName = dto.FatherName,
            GrandfatherName = dto.GrandfatherName,
            FamilyName = dto.FamilyName,
            Mobile = dto.Mobile,
            Email = dto.Email.ToLower(),
            NationalityId = dto.NationalityId,
            SpecialityId = dto.SpecialityId,
            ProfessionId = dto.ProfessionId,
            BranchId = dto.BranchId,
            Bio = dto.Bio,
            CvFileName = cvFileName,
            CvFilePath = cvFilePath,
            StatusId = defaultStatus.Id,
            SubmissionLanguage = dto.Language,
        };
        db.Applications.Add(app);
        await db.SaveChangesAsync();

        // Reload with relations for email
        await db.Entry(app).Reference(a => a.Speciality).LoadAsync();
        await db.Entry(app).Reference(a => a.Branch).LoadAsync();

        var fullName = $"{app.FirstName} {app.FatherName} {app.GrandfatherName} {app.FamilyName}";
        try
        {
            await emailService.SendApplicantConfirmationAsync(app.Email, fullName, refNumber, app.SubmittedAt, dto.Language);
            var adminLink = $"{config["Frontend:AdminUrl"]}/admin/applications/{app.Id}";
            await emailService.SendAdminNotificationAsync(fullName, app.Speciality!.NameEn, app.Branch!.NameEn, adminLink);
        }
        catch { /* do not fail submission if email fails */ }

        return Ok(new { referenceNumber = refNumber, submittedAt = app.SubmittedAt });
    }

    // GET /api/applications — admin list with filters
    [HttpGet, Authorize]
    public async Task<IActionResult> GetAll([FromQuery] ApplicationFilterDto filter)
    {
        var lang = Request.Headers["Accept-Language"].ToString().StartsWith("ar") ? "ar" : "en";
        var query = db.Applications
            .Include(a => a.Speciality).Include(a => a.Profession)
            .Include(a => a.Branch).Include(a => a.Nationality).Include(a => a.Status)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var s = filter.Search.ToLower();
            query = query.Where(a =>
                a.FirstName.ToLower().Contains(s) || a.FatherName.ToLower().Contains(s) ||
                a.GrandfatherName.ToLower().Contains(s) || a.FamilyName.ToLower().Contains(s) ||
                a.Mobile.Contains(s) || a.Email.ToLower().Contains(s));
        }
        if (filter.SpecialityId.HasValue) query = query.Where(a => a.SpecialityId == filter.SpecialityId);
        if (filter.ProfessionId.HasValue) query = query.Where(a => a.ProfessionId == filter.ProfessionId);
        if (filter.BranchId.HasValue) query = query.Where(a => a.BranchId == filter.BranchId);
        if (filter.NationalityId.HasValue) query = query.Where(a => a.NationalityId == filter.NationalityId);
        if (filter.StatusId.HasValue) query = query.Where(a => a.StatusId == filter.StatusId);
        if (filter.IsShortlisted.HasValue) query = query.Where(a => a.IsShortlisted == filter.IsShortlisted);
        if (filter.FromDate.HasValue) query = query.Where(a => a.SubmittedAt >= filter.FromDate);
        if (filter.ToDate.HasValue) query = query.Where(a => a.SubmittedAt <= filter.ToDate);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(a => a.SubmittedAt)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(a => new ApplicationListDto
            {
                Id = a.Id, ReferenceNumber = a.ReferenceNumber,
                FullName = $"{a.FirstName} {a.FatherName} {a.GrandfatherName} {a.FamilyName}",
                Mobile = a.Mobile, Email = a.Email,
                Speciality = lang == "ar" ? a.Speciality!.NameAr : a.Speciality!.NameEn,
                Profession = lang == "ar" ? a.Profession!.NameAr : a.Profession!.NameEn,
                Branch = lang == "ar" ? a.Branch!.NameAr : a.Branch!.NameEn,
                Nationality = lang == "ar" ? a.Nationality!.NameAr : a.Nationality!.NameEn,
                Status = lang == "ar" ? a.Status!.NameAr : a.Status!.NameEn,
                StatusColor = a.Status!.BadgeColor, IsShortlisted = a.IsShortlisted, SubmittedAt = a.SubmittedAt
            }).ToListAsync();

        return Ok(new { total, page = filter.Page, pageSize = filter.PageSize, items });
    }

    // GET /api/applications/{id}
    [HttpGet("{id}"), Authorize]
    public async Task<IActionResult> GetById(int id)
    {
        var a = await db.Applications
            .Include(x => x.Speciality).Include(x => x.Profession)
            .Include(x => x.Branch).Include(x => x.Nationality).Include(x => x.Status)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (a == null) return NotFound();

        var updatedBy = a.LastUpdatedByUserId != null
            ? (await db.AdminUsers.FindAsync(a.LastUpdatedByUserId))?.Name
            : null;

        return Ok(new ApplicationDetailDto
        {
            Id = a.Id, ReferenceNumber = a.ReferenceNumber,
            FirstName = a.FirstName, FatherName = a.FatherName, GrandfatherName = a.GrandfatherName, FamilyName = a.FamilyName,
            FullName = $"{a.FirstName} {a.FatherName} {a.GrandfatherName} {a.FamilyName}",
            Mobile = a.Mobile, Email = a.Email,
            Speciality = a.Speciality!.NameEn, Profession = a.Profession!.NameEn,
            Branch = a.Branch!.NameEn, Nationality = a.Nationality!.NameEn,
            Status = a.Status!.NameEn, StatusColor = a.Status.BadgeColor,
            StatusId = a.StatusId, IsShortlisted = a.IsShortlisted,
            Bio = a.Bio, CvFileName = a.CvFileName, AdminNotes = a.AdminNotes,
            LastUpdatedBy = updatedBy, LastUpdatedAt = a.LastUpdatedAt, SubmittedAt = a.SubmittedAt
        });
    }

    // PATCH /api/applications/{id}
    [HttpPatch("{id}"), Authorize]
    public async Task<IActionResult> Update(int id, UpdateApplicationDto dto)
    {
        var app = await db.Applications.FindAsync(id);
        if (app == null) return NotFound();
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        if (dto.StatusId.HasValue && dto.StatusId != app.StatusId)
        {
            var oldStatus = (await db.ApplicationStatuses.FindAsync(app.StatusId))?.NameEn;
            var newStatus = (await db.ApplicationStatuses.FindAsync(dto.StatusId))?.NameEn;
            db.AuditLogs.Add(new AuditLog
            {
                EntityType = "Application", EntityId = id.ToString(),
                ApplicationId = id, AdminUserId = userId,
                Action = "StatusChanged", OldValue = oldStatus, NewValue = newStatus
            });
            app.StatusId = dto.StatusId.Value;
        }
        if (dto.IsShortlisted.HasValue && dto.IsShortlisted != app.IsShortlisted)
        {
            db.AuditLogs.Add(new AuditLog
            {
                EntityType = "Application", EntityId = id.ToString(),
                ApplicationId = id, AdminUserId = userId,
                Action = "ShortlistToggled",
                OldValue = app.IsShortlisted.ToString(), NewValue = dto.IsShortlisted.Value.ToString()
            });
            app.IsShortlisted = dto.IsShortlisted.Value;
        }
        else if (dto.IsShortlisted.HasValue) app.IsShortlisted = dto.IsShortlisted.Value;
        app.LastUpdatedByUserId = userId;
        app.LastUpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return NoContent();
    }

    // POST /api/applications/{id}/notes
    [HttpPost("{id}/notes"), Authorize]
    public async Task<IActionResult> AddNote(int id, CreateNoteDto dto)
    {
        if (!await db.Applications.AnyAsync(a => a.Id == id)) return NotFound();
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var note = new ApplicationNote { ApplicationId = id, AdminUserId = userId, Content = dto.Content };
        db.ApplicationNotes.Add(note);
        db.AuditLogs.Add(new AuditLog
        {
            EntityType = "Application", EntityId = id.ToString(),
            ApplicationId = id, AdminUserId = userId,
            Action = "NoteAdded", NewValue = dto.Content
        });
        await db.SaveChangesAsync();
        await db.Entry(note).Reference(n => n.AdminUser).LoadAsync();
        return Ok(new ApplicationNoteDto { Id = note.Id, Content = note.Content, AuthorName = note.AdminUser!.Name, CreatedAt = note.CreatedAt });
    }

    // GET /api/applications/{id}/notes
    [HttpGet("{id}/notes"), Authorize]
    public async Task<IActionResult> GetNotes(int id)
    {
        if (!await db.Applications.AnyAsync(a => a.Id == id)) return NotFound();
        var notes = await db.ApplicationNotes
            .Where(n => n.ApplicationId == id)
            .Include(n => n.AdminUser)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new ApplicationNoteDto { Id = n.Id, Content = n.Content, AuthorName = n.AdminUser!.Name, CreatedAt = n.CreatedAt })
            .ToListAsync();
        return Ok(notes);
    }

    // GET /api/applications/{id}/cv
    [HttpGet("{id}/cv"), Authorize]
    public async Task<IActionResult> DownloadCv(int id)
    {
        var app = await db.Applications.FindAsync(id);
        if (app == null || app.CvFilePath == null) return NotFound();
        if (!System.IO.File.Exists(app.CvFilePath)) return NotFound();
        var bytes = await System.IO.File.ReadAllBytesAsync(app.CvFilePath);
        return File(bytes, "application/pdf", app.CvFileName ?? "cv.pdf");
    }

    // GET /api/applications/export
    [HttpGet("export"), Authorize]
    public async Task<IActionResult> Export([FromQuery] ApplicationFilterDto filter)
    {
        filter.PageSize = 10000;
        filter.Page = 1;
        var result = await GetAll(filter) as OkObjectResult;
        var data = result?.Value;
        var items = (IEnumerable<ApplicationListDto>)data!.GetType().GetProperty("items")!.GetValue(data)!;
        var pdf = pdfService.ExportApplications(items);
        return File(pdf, "application/pdf", $"malahi-applications-{DateTime.UtcNow:yyyyMMdd}.pdf");
    }

    // GET /api/applications/check-email
    [HttpGet("check-email")]
    public async Task<IActionResult> CheckEmail([FromQuery] string email)
        => Ok(new { exists = await db.Applications.AnyAsync(a => a.Email == email.ToLower()) });

    // GET /api/applications/check-mobile
    [HttpGet("check-mobile")]
    public async Task<IActionResult> CheckMobile([FromQuery] string mobile)
        => Ok(new { exists = await db.Applications.AnyAsync(a => a.Mobile == mobile) });
}
