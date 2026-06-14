using Microsoft.EntityFrameworkCore;
using MalahiCareers.API.Models;

namespace MalahiCareers.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Application> Applications => Set<Application>();
    public DbSet<Branch> Branches => Set<Branch>();
    public DbSet<Speciality> Specialities => Set<Speciality>();
    public DbSet<Profession> Professions => Set<Profession>();
    public DbSet<Nationality> Nationalities => Set<Nationality>();
    public DbSet<ApplicationStatus> ApplicationStatuses => Set<ApplicationStatus>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<ApplicationNote> ApplicationNotes => Set<ApplicationNote>();
    public DbSet<EmailTemplate> EmailTemplates => Set<EmailTemplate>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<SystemSetting>().HasKey(s => s.Key);
        modelBuilder.Entity<SystemSetting>().HasData(
            new SystemSetting
            {
                Key = "upload_path",
                Value = "uploads/cvs",
                Description = "Directory where uploaded CV files are stored. Use a relative path (from app root) or an absolute path."
            }
        );

        modelBuilder.Entity<Application>()
            .HasIndex(a => a.Email).IsUnique();
        modelBuilder.Entity<Application>()
            .HasIndex(a => a.Mobile).IsUnique();
        modelBuilder.Entity<Application>()
            .HasIndex(a => a.ReferenceNumber).IsUnique();

        modelBuilder.Entity<AdminUser>()
            .HasIndex(u => u.Email).IsUnique();

        modelBuilder.Entity<ApplicationNote>()
            .HasOne(n => n.Application).WithMany(a => a.Notes)
            .HasForeignKey(n => n.ApplicationId).OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ApplicationNote>()
            .HasOne(n => n.AdminUser).WithMany()
            .HasForeignKey(n => n.AdminUserId).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<ApplicationNote>()
            .HasIndex(n => n.ApplicationId);

        modelBuilder.Entity<AuditLog>()
            .HasOne(a => a.Application).WithMany()
            .HasForeignKey(a => a.ApplicationId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);
        modelBuilder.Entity<AuditLog>()
            .HasOne(a => a.AdminUser).WithMany()
            .HasForeignKey(a => a.AdminUserId)
            .OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<AuditLog>()
            .HasIndex(a => a.EntityType);
        modelBuilder.Entity<AuditLog>()
            .HasIndex(a => a.CreatedAt);

        // Seed default statuses
        modelBuilder.Entity<ApplicationStatus>().HasData(
            new ApplicationStatus { Id = 1, NameEn = "Waiting", NameAr = "قيد الانتظار", BadgeColor = "#F59E0B" },
            new ApplicationStatus { Id = 2, NameEn = "Accepted", NameAr = "تم القبول", BadgeColor = "#10B981" },
            new ApplicationStatus { Id = 3, NameEn = "Rejected", NameAr = "الرفض", BadgeColor = "#EF4444" },
            new ApplicationStatus { Id = 4, NameEn = "Reserve", NameAr = "الاحتياط", BadgeColor = "#6366F1" }
        );

        modelBuilder.Entity<Branch>().HasData(
            new Branch { Id = 1, NameEn = "Riyadh (Main)", NameAr = "الرياض (الرئيسي)" },
            new Branch { Id = 2, NameEn = "Jeddah", NameAr = "جدة" },
            new Branch { Id = 3, NameEn = "Dammam", NameAr = "الدمام" },
            new Branch { Id = 4, NameEn = "Mecca", NameAr = "مكة المكرمة" }
        );

        modelBuilder.Entity<Speciality>().HasData(
            new Speciality { Id = 1, NameEn = "Software Engineering", NameAr = "هندسة البرمجيات" },
            new Speciality { Id = 2, NameEn = "Marketing", NameAr = "التسويق" },
            new Speciality { Id = 3, NameEn = "Accounting", NameAr = "المحاسبة" },
            new Speciality { Id = 4, NameEn = "Operations", NameAr = "العمليات" },
            new Speciality { Id = 5, NameEn = "HR", NameAr = "الموارد البشرية" },
            new Speciality { Id = 6, NameEn = "Legal", NameAr = "الشؤون القانونية" }
        );

        modelBuilder.Entity<Profession>().HasData(
            new Profession { Id = 1, NameEn = "Manager", NameAr = "مدير" },
            new Profession { Id = 2, NameEn = "Engineer", NameAr = "مهندس" },
            new Profession { Id = 3, NameEn = "Analyst", NameAr = "محلل" },
            new Profession { Id = 4, NameEn = "Designer", NameAr = "مصمم" },
            new Profession { Id = 5, NameEn = "Specialist", NameAr = "أخصائي" },
            new Profession { Id = 6, NameEn = "Coordinator", NameAr = "منسق" }
        );

        modelBuilder.Entity<Nationality>().HasData(
            new Nationality { Id = 1, NameEn = "Saudi Arabian", NameAr = "سعودي", IsDefault = true },
            new Nationality { Id = 2, NameEn = "Yemeni", NameAr = "يمني" },
            new Nationality { Id = 3, NameEn = "Egyptian", NameAr = "مصري" },
            new Nationality { Id = 4, NameEn = "Jordanian", NameAr = "أردني" },
            new Nationality { Id = 5, NameEn = "Pakistani", NameAr = "باكستاني" }
        );

        modelBuilder.Entity<EmailTemplate>().HasData(
            new EmailTemplate { Id = 1, Key = "applicant_confirmation", Language = "en",
                Subject = "Thank you for applying to Malahi",
                Body = "Dear {{FullName}},\n\nThank you for submitting your profile to Malahi. We have received your information and will be in touch if there is a suitable opportunity.\n\nReference Number: {{ReferenceNumber}}\nSubmission Date: {{SubmissionDate}}\n\nBest regards,\nMalahi Team" },
            new EmailTemplate { Id = 2, Key = "applicant_confirmation", Language = "ar",
                Subject = "شكراً لتقديمك في ملاهي",
                Body = "عزيزي {{FullName}},\n\nشكراً لك على تقديم ملفك الشخصي إلى ملاهي. لقد استلمنا معلوماتك وسنتواصل معك عند توفر فرصة مناسبة.\n\nرقم المرجع: {{ReferenceNumber}}\nتاريخ التقديم: {{SubmissionDate}}\n\nمع التحية,\nفريق ملاهي" },
            new EmailTemplate { Id = 3, Key = "admin_notification", Language = "en",
                Subject = "New Career Application Received",
                Body = "A new application has been submitted.\n\nApplicant: {{FullName}}\nSpeciality: {{Speciality}}\nBranch: {{Branch}}\n\nView application: {{AdminLink}}" }
        );
    }
}
