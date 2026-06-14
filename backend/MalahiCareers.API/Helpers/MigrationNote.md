# Running Migrations

```bash
cd backend/MalahiCareers.API
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate --output-dir Data/Migrations
dotnet ef database update
```

The app also auto-migrates on startup (`db.Database.Migrate()` in Program.cs).
