using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using MalahiCareers.API.DTOs;

namespace MalahiCareers.API.Services;

public class PdfExportService
{
    public byte[] ExportApplications(IEnumerable<ApplicationListDto> applications)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var list = applications.ToList();

        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(1, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(9));

                page.Header().Column(col =>
                {
                    col.Item().Text("Malahi — Careers Applications Export")
                        .FontSize(16).Bold().AlignCenter();
                    col.Item().Text($"Generated: {DateTime.UtcNow:dd MMM yyyy HH:mm} UTC")
                        .FontSize(9).AlignCenter();
                    col.Item().Height(8);
                });

                page.Content().Table(table =>
                {
                    table.ColumnsDefinition(cols =>
                    {
                        cols.ConstantColumn(28);   // #
                        cols.RelativeColumn(3);     // Full Name
                        cols.RelativeColumn(2);     // Mobile
                        cols.RelativeColumn(2);     // Speciality
                        cols.RelativeColumn(2);     // Branch
                        cols.RelativeColumn(2);     // Status
                        cols.ConstantColumn(60);    // Shortlisted
                        cols.RelativeColumn(2);     // Submitted
                    });

                    static IContainer HeaderCell(IContainer c) =>
                        c.Background("#374151").Padding(4);

                    table.Header(header =>
                    {
                        foreach (var h in new[] { "#", "Full Name", "Mobile", "Speciality", "Branch", "Status", "Shortlisted", "Submitted" })
                            header.Cell().Element(HeaderCell).Text(h).FontColor("#FFFFFF").Bold().FontSize(8);
                    });

                    var row = 0;
                    foreach (var app in list)
                    {
                        row++;
                        var bg = row % 2 == 0 ? "#F9FAFB" : "#FFFFFF";

                        IContainer Cell(IContainer c) => c.Background(bg).BorderBottom(1).BorderColor("#E5E7EB").Padding(4);

                        table.Cell().Element(Cell).Text(row.ToString()).FontSize(8);
                        table.Cell().Element(Cell).Text(app.FullName).FontSize(8);
                        table.Cell().Element(Cell).Text(app.Mobile).FontSize(8);
                        table.Cell().Element(Cell).Text(app.Speciality).FontSize(8);
                        table.Cell().Element(Cell).Text(app.Branch).FontSize(8);
                        table.Cell().Element(Cell).Text(app.Status).FontSize(8);
                        table.Cell().Element(Cell).Text(app.IsShortlisted ? "Yes" : "").FontSize(8);
                        table.Cell().Element(Cell).Text(app.SubmittedAt.ToString("dd/MM/yyyy")).FontSize(8);
                    }
                });

                page.Footer().AlignCenter().Text(t =>
                {
                    t.Span("Page ").FontSize(8);
                    t.CurrentPageNumber().FontSize(8);
                    t.Span(" of ").FontSize(8);
                    t.TotalPages().FontSize(8);
                });
            });
        }).GeneratePdf();
    }
}
