# Customer Support Portal - Run Script
# This script helps you run the project from your current location

Write-Host "🚀 Customer Support Portal Startup Script" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green

# Get current directory
$currentDir = Get-Location
Write-Host "Current directory: $currentDir" -ForegroundColor Yellow

# Find the project directories
$backendPath = Get-ChildItem -Path $currentDir -Recurse -Directory -Name "CustomerSupportPortal.API" | Select-Object -First 1
$frontendPath = Get-ChildItem -Path $currentDir -Recurse -Directory -Name "frontend" | Select-Object -First 1

if ($backendPath) {
    $fullBackendPath = Join-Path $currentDir $backendPath
    Write-Host "✅ Found backend at: $fullBackendPath" -ForegroundColor Green
} else {
    Write-Host "❌ Backend not found!" -ForegroundColor Red
    exit 1
}

if ($frontendPath) {
    $fullFrontendPath = Join-Path $currentDir $frontendPath
    Write-Host "✅ Found frontend at: $fullFrontendPath" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend not found!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Choose an option:" -ForegroundColor Cyan
Write-Host "1. Run Backend Only" -ForegroundColor White
Write-Host "2. Run Frontend Only" -ForegroundColor White
Write-Host "3. Setup Frontend Dependencies" -ForegroundColor White
Write-Host "4. Show Manual Commands" -ForegroundColor White
Write-Host "5. Exit" -ForegroundColor White

$choice = Read-Host "Enter your choice (1-5)"

switch ($choice) {
    "1" {
        Write-Host "🔧 Starting Backend..." -ForegroundColor Yellow
        Set-Location $fullBackendPath
        Write-Host "Running: dotnet run" -ForegroundColor Cyan
        dotnet run
    }
    "2" {
        Write-Host "🎨 Starting Frontend..." -ForegroundColor Yellow
        Set-Location $fullFrontendPath
        Write-Host "Running: npm start" -ForegroundColor Cyan
        npm start
    }
    "3" {
        Write-Host "📦 Installing Frontend Dependencies..." -ForegroundColor Yellow
        Set-Location $fullFrontendPath
        Write-Host "Running: npm install" -ForegroundColor Cyan
        npm install
    }
    "4" {
        Write-Host ""
        Write-Host "📋 Manual Commands:" -ForegroundColor Cyan
        Write-Host "==================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Backend (Terminal 1):" -ForegroundColor Yellow
        Write-Host "cd `"$fullBackendPath`"" -ForegroundColor White
        Write-Host "dotnet run" -ForegroundColor White
        Write-Host ""
        Write-Host "Frontend (Terminal 2):" -ForegroundColor Yellow
        Write-Host "cd `"$fullFrontendPath`"" -ForegroundColor White
        Write-Host "npm install" -ForegroundColor White
        Write-Host "npm start" -ForegroundColor White
        Write-Host ""
        Write-Host "URLs:" -ForegroundColor Yellow
        Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
        Write-Host "Backend:  http://localhost:5000" -ForegroundColor White
        Write-Host "Swagger:  http://localhost:5000" -ForegroundColor White
    }
    "5" {
        Write-Host "👋 Goodbye!" -ForegroundColor Green
        exit 0
    }
    default {
        Write-Host "❌ Invalid choice!" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")