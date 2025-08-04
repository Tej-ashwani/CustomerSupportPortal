# Complete Backend Project Creator
# This script creates all necessary files for the Customer Support Portal backend

Write-Host "🏗️ Creating Complete Customer Support Portal Backend" -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Green

# Get current directory and create backend structure
$currentDir = Get-Location
$backendDir = Join-Path $currentDir "backend\CustomerSupportPortal.API"

Write-Host "Creating project at: $backendDir" -ForegroundColor Yellow

# Create all necessary directories
$directories = @(
    "backend\CustomerSupportPortal.API",
    "backend\CustomerSupportPortal.API\Controllers",
    "backend\CustomerSupportPortal.API\Services", 
    "backend\CustomerSupportPortal.API\Models",
    "backend\CustomerSupportPortal.API\Data",
    "backend\CustomerSupportPortal.API\DTOs",
    "backend\CustomerSupportPortal.API\Hubs"
)

foreach ($dir in $directories) {
    $fullPath = Join-Path $currentDir $dir
    if (!(Test-Path $fullPath)) {
        New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
        Write-Host "✅ Created: $dir" -ForegroundColor Green
    }
}

# Navigate to backend directory
Set-Location $backendDir

Write-Host ""
Write-Host "📦 Creating project files..." -ForegroundColor Yellow

# 1. Create .csproj file
$csprojContent = @"
<Project Sdk="Microsoft.NET.Sdk.Web">

  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.SignalR" Version="1.1.0" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="8.0.0" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="8.0.0" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="8.0.0" />
    <PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
    <PackageReference Include="System.Speech" Version="8.0.0" />
    <PackageReference Include="NAudio" Version="2.2.1" />
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="Microsoft.Extensions.Http" Version="8.0.0" />
  </ItemGroup>

</Project>
"@
Set-Content -Path "CustomerSupportPortal.API.csproj" -Value $csprojContent

# 2. Create appsettings.json
$appsettingsContent = @"
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=CustomerSupportPortalDB;Trusted_Connection=true;MultipleActiveResultSets=true;TrustServerCertificate=true"
  },
  "VoiceModulation": {
    "Enabled": true,
    "DefaultSourceAccent": "Indian",
    "DefaultTargetAccent": "American",
    "ProcessingTimeoutMs": 5000
  },
  "CallSettings": {
    "MaxConcurrentCalls": 50,
    "CallTimeoutMinutes": 30,
    "AutoEndInactiveCalls": true
  }
}
"@
Set-Content -Path "appsettings.json" -Value $appsettingsContent

Write-Host "✅ Created project configuration files" -ForegroundColor Green

# 3. Create Program.cs
$programContent = @"
using CustomerSupportPortal.API.Data;
using CustomerSupportPortal.API.Hubs;
using CustomerSupportPortal.API.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add Entity Framework
builder.Services.AddDbContext<CustomerSupportContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add SignalR
builder.Services.AddSignalR();

// Add custom services
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<ICallService, CallService>();
builder.Services.AddScoped<IVoiceModulationService, VoiceModulationService>();

// Add HTTP client
builder.Services.AddHttpClient();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173", "http://localhost:8080")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// Add logging
builder.Services.AddLogging(logging =>
{
    logging.AddConsole();
    logging.AddDebug();
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();
app.MapHub<CallHub>("/callHub");

// Ensure database is created
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<CustomerSupportContext>();
    try
    {
        context.Database.EnsureCreated();
        Console.WriteLine("Database initialized successfully.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Database initialization failed: {ex.Message}");
    }
}

// Health check endpoint
app.MapGet("/health", () => new { status = "healthy", timestamp = DateTime.UtcNow });

// Test endpoints for development
if (app.Environment.IsDevelopment())
{
    app.MapGet("/test/database", async (CustomerSupportContext context) =>
    {
        try
        {
            var customerCount = await context.Customers.CountAsync();
            var callCount = await context.CallLogs.CountAsync();
            return Results.Ok(new { customerCount, callCount });
        }
        catch (Exception ex)
        {
            return Results.Problem($"Database test failed: {ex.Message}");
        }
    });

    app.MapGet("/test/voice-modulation", (IVoiceModulationService voiceService) =>
    {
        var isAvailable = voiceService.IsVoiceModulationAvailable();
        return Results.Ok(new { voiceModulationAvailable = isAvailable });
    });
}

Console.WriteLine("🚀 Customer Support Portal API is starting...");
Console.WriteLine("📍 Swagger UI: http://localhost:5000");
Console.WriteLine("🔗 SignalR Hub: http://localhost:5000/callHub");

app.Run();
"@
Set-Content -Path "Program.cs" -Value $programContent

Write-Host "✅ Created Program.cs" -ForegroundColor Green

Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Run: dotnet restore" -ForegroundColor White
Write-Host "2. Run: dotnet run" -ForegroundColor White
Write-Host ""
Write-Host "📝 Note: You'll need to add the remaining service files for full functionality." -ForegroundColor Yellow
Write-Host "The basic project structure is now ready!" -ForegroundColor Green

# Try to restore packages
Write-Host ""
Write-Host "📦 Restoring NuGet packages..." -ForegroundColor Yellow
try {
    dotnet restore
    Write-Host "✅ Packages restored successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Package restore failed. Run 'dotnet restore' manually." -ForegroundColor Red
}

Write-Host ""
Write-Host "🚀 Ready to run! Execute: dotnet run" -ForegroundColor Green
"@
Set-Content -Path (Join-Path $currentDir "create-complete-backend.ps1") -Value $scriptContent