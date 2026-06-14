using System.ComponentModel.DataAnnotations;

namespace MalahiCareers.API.DTOs;

public class LookupItemDto
{
    public int Id { get; set; }
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class CreateLookupDto
{
    [Required] public string NameEn { get; set; } = string.Empty;
    [Required] public string NameAr { get; set; } = string.Empty;
}

public class StatusDto : LookupItemDto
{
    public string BadgeColor { get; set; } = string.Empty;
}

public class CreateStatusDto : CreateLookupDto
{
    public string BadgeColor { get; set; } = "#6B7280";
}

public class EmailTemplateDto
{
    public int Id { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

public class SystemSettingDto
{
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdateSystemSettingDto
{
    [Required] public string Value { get; set; } = string.Empty;
}
