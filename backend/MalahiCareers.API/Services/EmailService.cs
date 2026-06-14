using MailKit.Net.Smtp;
using MimeKit;
using MalahiCareers.API.Data;
using Microsoft.EntityFrameworkCore;

namespace MalahiCareers.API.Services;

public interface IEmailService
{
    Task SendApplicantConfirmationAsync(string toEmail, string fullName, string referenceNumber, DateTime submittedAt, string language);
    Task SendAdminNotificationAsync(string fullName, string speciality, string branch, string adminLink);
}

public class EmailService(IConfiguration config, AppDbContext db) : IEmailService
{
    public async Task SendApplicantConfirmationAsync(string toEmail, string fullName, string referenceNumber, DateTime submittedAt, string language)
    {
        var template = await db.EmailTemplates
            .FirstOrDefaultAsync(t => t.Key == "applicant_confirmation" && t.Language == language)
            ?? await db.EmailTemplates.FirstAsync(t => t.Key == "applicant_confirmation" && t.Language == "en");

        var body = template.Body
            .Replace("{{FullName}}", fullName)
            .Replace("{{ReferenceNumber}}", referenceNumber)
            .Replace("{{SubmissionDate}}", submittedAt.ToString("dd MMM yyyy"));

        await SendAsync(toEmail, fullName, template.Subject, body);
    }

    public async Task SendAdminNotificationAsync(string fullName, string speciality, string branch, string adminLink)
    {
        var superAdmins = await db.AdminUsers
            .Where(u => u.Role == "SuperAdmin" && u.IsActive)
            .ToListAsync();

        var template = await db.EmailTemplates
            .FirstOrDefaultAsync(t => t.Key == "admin_notification" && t.Language == "en");
        if (template == null) return;

        var body = template.Body
            .Replace("{{FullName}}", fullName)
            .Replace("{{Speciality}}", speciality)
            .Replace("{{Branch}}", branch)
            .Replace("{{AdminLink}}", adminLink);

        foreach (var admin in superAdmins)
            await SendAsync(admin.Email, admin.Name, template.Subject, body);
    }

    private async Task SendAsync(string toEmail, string toName, string subject, string body)
    {
        var smtpHost = config["Smtp:Host"] ?? "smtp.gmail.com";
        var smtpPort = int.Parse(config["Smtp:Port"] ?? "587");
        var smtpUser = config["Smtp:User"] ?? "";
        var smtpPass = config["Smtp:Pass"] ?? "";
        var fromEmail = config["Smtp:From"] ?? smtpUser;
        var fromName = config["Smtp:FromName"] ?? "Malahi Careers";

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(fromName, fromEmail));
        message.To.Add(new MailboxAddress(toName, toEmail));
        message.Subject = subject;
        message.Body = new TextPart("plain") { Text = body };

        using var client = new SmtpClient();
        await client.ConnectAsync(smtpHost, smtpPort, MailKit.Security.SecureSocketOptions.StartTls);
        await client.AuthenticateAsync(smtpUser, smtpPass);
        await client.SendAsync(message);
        await client.DisconnectAsync(true);
    }
}
