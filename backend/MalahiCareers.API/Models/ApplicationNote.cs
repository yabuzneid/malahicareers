namespace MalahiCareers.API.Models;

public class ApplicationNote
{
    public int Id { get; set; }
    public int ApplicationId { get; set; }
    public Application? Application { get; set; }
    public string AdminUserId { get; set; } = string.Empty;
    public AdminUser? AdminUser { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
