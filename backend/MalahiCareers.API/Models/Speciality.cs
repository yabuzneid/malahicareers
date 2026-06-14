namespace MalahiCareers.API.Models;
public class Speciality
{
    public int Id { get; set; }
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public ICollection<Application> Applications { get; set; } = new List<Application>();
}
