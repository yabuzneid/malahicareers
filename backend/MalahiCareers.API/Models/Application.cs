namespace MalahiCareers.API.Models;
public class Application
{
    public int Id { get; set; }
    public string ReferenceNumber { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string FatherName { get; set; } = string.Empty;
    public string GrandfatherName { get; set; } = string.Empty;
    public string FamilyName { get; set; } = string.Empty;
    public string Mobile { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int NationalityId { get; set; }
    public Nationality? Nationality { get; set; }
    public int SpecialityId { get; set; }
    public Speciality? Speciality { get; set; }
    public int ProfessionId { get; set; }
    public Profession? Profession { get; set; }
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
    public string? Bio { get; set; }
    public string? CvFileName { get; set; }
    public string? CvFilePath { get; set; }
    public int StatusId { get; set; }
    public ApplicationStatus? Status { get; set; }
    public bool IsShortlisted { get; set; }
    public string? AdminNotes { get; set; }
    public string? LastUpdatedByUserId { get; set; }
    public DateTime? LastUpdatedAt { get; set; }
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public string SubmissionLanguage { get; set; } = "en";
    public ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();
    public ICollection<ApplicationNote> Notes { get; set; } = new List<ApplicationNote>();
}
