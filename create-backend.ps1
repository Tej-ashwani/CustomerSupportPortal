# Create Backend Project Script
Write-Host "🏗️ Creating Customer Support Portal Backend" -ForegroundColor Green

# Get current directory
$currentDir = Get-Location
$backendDir = Join-Path $currentDir "backend\CustomerSupportPortal.API"

Write-Host "Creating backend project at: $backendDir" -ForegroundColor Yellow

# Create directory if it doesn't exist
if (!(Test-Path $backendDir)) {
    New-Item -ItemType Directory -Path $backendDir -Force
    Write-Host "✅ Created directory: $backendDir" -ForegroundColor Green
} else {
    Write-Host "✅ Directory exists: $backendDir" -ForegroundColor Green
}

# Navigate to backend directory
Set-Location $backendDir

# Check if .csproj file exists
$csprojFile = "CustomerSupportPortal.API.csproj"
if (!(Test-Path $csprojFile)) {
    Write-Host "❌ Project file not found. Creating new project..." -ForegroundColor Red
    
    # Create new web API project
    dotnet new webapi -n CustomerSupportPortal.API --force
    
    # Add required packages
    Write-Host "📦 Adding required packages..." -ForegroundColor Yellow
    dotnet add package Microsoft.EntityFrameworkCore.SqlServer
    dotnet add package Microsoft.EntityFrameworkCore.Tools
    dotnet add package Microsoft.EntityFrameworkCore.Design
    dotnet add package Microsoft.AspNetCore.SignalR
    dotnet add package Swashbuckle.AspNetCore
    dotnet add package System.Speech
    dotnet add package NAudio
    dotnet add package Newtonsoft.Json
    dotnet add package Microsoft.Extensions.Http
    
    Write-Host "✅ Project created and packages added!" -ForegroundColor Green
} else {
    Write-Host "✅ Project file exists!" -ForegroundColor Green
}

# Check if Program.cs exists and has content
if ((Test-Path "Program.cs") -and ((Get-Content "Program.cs" | Measure-Object -Line).Lines -gt 10)) {
    Write-Host "✅ Program.cs exists with content!" -ForegroundColor Green
} else {
    Write-Host "❌ Program.cs missing or empty. You need to add the backend code!" -ForegroundColor Red
    Write-Host "Please copy the Program.cs content from the project files." -ForegroundColor Yellow
}

# Try to run the project
Write-Host ""
Write-Host "🚀 Attempting to run the project..." -ForegroundColor Cyan
Write-Host "If this fails, you need to copy the complete backend code." -ForegroundColor Yellow
Write-Host ""

dotnet run