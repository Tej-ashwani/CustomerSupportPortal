@echo off
echo Setting up Customer Support Portal...

REM Create a simple project directory
cd C:\
mkdir CustomerSupportPortal
cd CustomerSupportPortal

echo Created project directory at C:\CustomerSupportPortal

REM Create backend directory structure
mkdir backend
mkdir backend\CustomerSupportPortal.API
mkdir backend\CustomerSupportPortal.API\Controllers
mkdir backend\CustomerSupportPortal.API\Services
mkdir backend\CustomerSupportPortal.API\Models
mkdir backend\CustomerSupportPortal.API\Data
mkdir backend\CustomerSupportPortal.API\DTOs
mkdir backend\CustomerSupportPortal.API\Hubs

REM Create frontend directory
mkdir frontend
mkdir frontend\src
mkdir frontend\src\components
mkdir frontend\src\components\ui
mkdir frontend\src\services
mkdir frontend\src\store
mkdir frontend\src\lib
mkdir frontend\public

echo Directory structure created!
echo.
echo Next steps:
echo 1. Copy the project files to C:\CustomerSupportPortal
echo 2. Open two terminals:
echo    Terminal 1: cd C:\CustomerSupportPortal\backend\CustomerSupportPortal.API && dotnet run
echo    Terminal 2: cd C:\CustomerSupportPortal\frontend && npm install && npm start
echo.
pause