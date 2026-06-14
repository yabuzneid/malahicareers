namespace MalahiCareers.API.Models;
public class AuditLog
{
    public int Id { get; set; }
    public string EntityType { get; set; } = string.Empty;   // "Application", "Branch", "User", …
    public string? EntityId { get; set; }                    // flexible string ID
    public int? ApplicationId { get; set; }                  // nullable — only set for Application logs
    public Application? Application { get; set; }
    public string AdminUserId { get; set; } = string.Empty;
    public AdminUser? AdminUser { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
