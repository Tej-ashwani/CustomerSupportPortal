using Microsoft.EntityFrameworkCore;
using CustomerSupportPortal.API.Data;
using CustomerSupportPortal.API.Services;
using CustomerSupportPortal.API.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();

// Add Entity Framework
builder.Services.AddDbContext<CustomerSupportContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add custom services
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<ICallService, CallService>();
builder.Services.AddScoped<IVoiceModulationService, VoiceModulationService>();

// Add SignalR for real-time communication
builder.Services.AddSignalR();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173", "http://localhost:8080")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Add Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { 
        Title = "Customer Support Portal API", 
        Version = "v1",
        Description = "API for Customer Support Portal with real-time call handling and voice modulation"
    });
});

// Add HTTP client for external API calls
builder.Services.AddHttpClient();

// Add logging
builder.Services.AddLogging(logging =>
{
    logging.AddConsole();
    logging.AddDebug();
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Customer Support Portal API V1");
        c.RoutePrefix = string.Empty; // Set Swagger UI at app's root
    });
}

app.UseHttpsRedirection();

// Enable CORS
app.UseCors("AllowFrontend");

app.UseAuthorization();

// Map controllers
app.MapControllers();

// Map SignalR hub
app.MapHub<CallHub>("/callHub");

// Ensure database is created and seeded
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<CustomerSupportContext>();
    try
    {
        // Create database if it doesn't exist
        context.Database.EnsureCreated();
        
        // Run migrations if any
        if (context.Database.GetPendingMigrations().Any())
        {
            context.Database.Migrate();
        }
        
        Console.WriteLine("Database initialized successfully");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Error initializing database: {ex.Message}");
        // Log but don't crash the application
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Failed to initialize database");
    }
}

// Add health check endpoint
app.MapGet("/health", () => new { Status = "Healthy", Timestamp = DateTime.UtcNow });

// Add test endpoints for development
if (app.Environment.IsDevelopment())
{
    app.MapGet("/test/voice-modulation", async (IVoiceModulationService voiceService) =>
    {
        var isAvailable = await voiceService.IsVoiceModulationAvailableAsync();
        return new { VoiceModulationAvailable = isAvailable };
    });
    
    app.MapGet("/test/database", async (CustomerSupportContext context) =>
    {
        var customerCount = await context.Customers.CountAsync();
        var callCount = await context.CallLogs.CountAsync();
        return new { CustomerCount = customerCount, CallCount = callCount };
    });
}

Console.WriteLine("Customer Support Portal API starting...");
Console.WriteLine($"Environment: {app.Environment.EnvironmentName}");
Console.WriteLine("Available endpoints:");
Console.WriteLine("- Swagger UI: /");
Console.WriteLine("- Health Check: /health");
Console.WriteLine("- SignalR Hub: /callHub");
Console.WriteLine("- API Base: /api");

app.Run();