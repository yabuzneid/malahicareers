namespace MalahiCareers.API.Models;
public class ApplicationStatus
{
    public int Id { get; set; }
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string BadgeColor { get; set; } = "#6B7280";
    public bool IsActive { get; set; } = true;
    public ICollection<Application> Applications { get; set; } = new List<Application>();
}
