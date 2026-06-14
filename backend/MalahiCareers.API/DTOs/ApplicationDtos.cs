using System.ComponentModel.DataAnnotations;

namespace MalahiCareers.API.DTOs;

public class SubmitApplicationDto
{
    [Required, MaxLength(50)] public string FirstName { get; set; } = string.Empty;
    [Required, MaxLength(50)] public string FatherName { get; set; } = string.Empty;
    [Required, MaxLength(50)] public string GrandfatherName { get; set; } = string.Empty;
    [Required, MaxLength(50)] public string FamilyName { get; set; } = string.Empty;
    [Required, Phone] public string Mobile { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public int NationalityId { get; set; }
    [Required] public int SpecialityId { get; set; }
    [Required] public int ProfessionId { get; set; }
    [Required] public int BranchId { get; set; }
    [MaxLength(500)] public string? Bio { get; set; }
    public string Language { get; set; } = "en";
}

public class ApplicationListDto
{
    public int Id { get; set; }
    public string ReferenceNumber { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Mobile { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Speciality { get; set; } = string.Empty;
    public string Profession { get; set; } = string.Empty;
    public string Branch { get; set; } = string.Empty;
    public string Nationality { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string StatusColor { get; set; } = string.Empty;
    public bool IsShortlisted { get; set; }
    public DateTime SubmittedAt { get; set; }
}

public class ApplicationDetailDto : ApplicationListDto
{
    public string FirstName { get; set; } = string.Empty;
    public string FatherName { get; set; } = string.Empty;
    public string GrandfatherName { get; set; } = string.Empty;
    public string FamilyName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public string? CvFileName { get; set; }
    public int StatusId { get; set; }
    public string? AdminNotes { get; set; }
    public string? LastUpdatedBy { get; set; }
    public DateTime? LastUpdatedAt { get; set; }
}

public class UpdateApplicationDto
{
    public int? StatusId { get; set; }
    public bool? IsShortlisted { get; set; }
}

public class CreateNoteDto
{
    [Required, MinLength(1), MaxLength(2000)]
    public string Content { get; set; } = string.Empty;
}

public class ApplicationNoteDto
{
    public int Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class ApplicationFilterDto
{
    public string? Search { get; set; }
    public int? SpecialityId { get; set; }
    public int? ProfessionId { get; set; }
    public int? BranchId { get; set; }
    public int? NationalityId { get; set; }
    public int? StatusId { get; set; }
    public bool? IsShortlisted { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}
