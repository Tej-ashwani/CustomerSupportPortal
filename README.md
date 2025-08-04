# Customer Support Portal

A modern, real-time customer support portal with voice accent conversion capabilities. Built with React, TypeScript, C# .NET, and featuring glassmorphism UI design with smooth animations.

## 🚀 Features

### Core Functionality
- **Real-time Call Detection**: Incoming calls appear instantly with animated notifications
- **Automatic Customer Lookup**: Customer information displays automatically using phone number
- **Two-way Voice Communication**: Full duplex audio communication with WebRTC
- **Voice Accent Conversion**: Real-time Indian to American accent modulation
- **Modern UI**: Glassmorphism design with Framer Motion animations
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

### Technical Features
- **Real-time Updates**: SignalR for instant notifications and communication
- **State Management**: Zustand for efficient state management
- **API Integration**: Axios with comprehensive error handling
- **Component Library**: ShadCN/UI with custom variants
- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Comprehensive error boundaries and user feedback

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │   C# Web API    │    │  SQL Server DB  │
│                 │    │                 │    │                 │
│ • Modern UI     │◄──►│ • SignalR Hub   │◄──►│ • Customer Data │
│ • Framer Motion │    │ • Voice Service │    │ • Call Logs     │
│ • ShadCN/UI     │    │ • Call Service  │    │ • Relationships │
│ • Zustand       │    │ • API Endpoints │    │ • Indexing      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

### System Requirements
- **Node.js**: 18.0 or higher
- **npm**: 9.0 or higher
- **.NET SDK**: 8.0 or higher
- **SQL Server**: LocalDB or SQL Server 2019+

### Development Tools (Recommended)
- **Visual Studio Code** with extensions:
  - C# Dev Kit
  - React Extension Pack
  - Tailwind CSS IntelliSense
  - TypeScript Importer

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd CustomerSupportPortal
```

### 2. Backend Setup

#### Navigate to Backend Directory
```bash
cd backend/CustomerSupportPortal.API
```

#### Install Dependencies
```bash
dotnet restore
```

#### Configure Database Connection
Edit `appsettings.json` to update the connection string if needed:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=CustomerSupportPortalDB;Trusted_Connection=true;MultipleActiveResultSets=true;TrustServerCertificate=true"
  }
}
```

#### Run Database Migrations
```bash
dotnet ef database update
```
*Note: The application will automatically create and seed the database on first run if this step is skipped.*

#### Start the Backend
```bash
dotnet run
```

The API will be available at:
- **HTTP**: http://localhost:5000
- **HTTPS**: https://localhost:5001
- **Swagger UI**: http://localhost:5000

### 3. Frontend Setup

#### Navigate to Frontend Directory
```bash
cd frontend
```

#### Install Dependencies
```bash
npm install
```

#### Configure Environment Variables
Create a `.env` file in the frontend directory:
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000

# Development Settings
REACT_APP_ENVIRONMENT=development
REACT_APP_LOG_LEVEL=debug

# Feature Flags
REACT_APP_ENABLE_VOICE_MODULATION=true
REACT_APP_ENABLE_DEMO_MODE=true
```

#### Start the Development Server
```bash
npm run dev
# or
npm start
```

The frontend will be available at: http://localhost:3000

## 🔧 Environment Configuration

### Backend Environment Variables

Create `appsettings.Development.json` for development settings:
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning",
      "Microsoft.EntityFrameworkCore": "Information"
    }
  },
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
  },
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://localhost:8080"
    ]
  }
}
```

For production, create `appsettings.Production.json`:
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-production-server;Database=CustomerSupportPortalDB;User Id=your-user;Password=your-password;TrustServerCertificate=true"
  },
  "Cors": {
    "AllowedOrigins": [
      "https://your-production-domain.com"
    ]
  }
}
```

### Frontend Environment Variables

#### Development (`.env.development`)
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENVIRONMENT=development
REACT_APP_LOG_LEVEL=debug
REACT_APP_ENABLE_VOICE_MODULATION=true
REACT_APP_ENABLE_DEMO_MODE=true
```

#### Production (`.env.production`)
```env
REACT_APP_API_URL=https://your-api-domain.com
REACT_APP_ENVIRONMENT=production
REACT_APP_LOG_LEVEL=error
REACT_APP_ENABLE_VOICE_MODULATION=true
REACT_APP_ENABLE_DEMO_MODE=false
```

## 🚀 Running the Application

### Development Mode

#### Terminal 1: Start Backend
```bash
cd backend/CustomerSupportPortal.API
dotnet run
```

#### Terminal 2: Start Frontend
```bash
cd frontend
npm run dev
```

### Production Mode

#### Backend
```bash
cd backend/CustomerSupportPortal.API
dotnet publish -c Release -o ./publish
cd publish
dotnet CustomerSupportPortal.API.dll
```

#### Frontend
```bash
cd frontend
npm run build
# Serve the build folder using your preferred web server
```

## 📊 API Endpoints

### Health & Testing
- `GET /health` - System health check
- `GET /test/database` - Database connection test
- `GET /test/voice-modulation` - Voice system availability

### Customer Management
- `GET /api/customer/phone/{phoneNumber}` - Get customer by phone
- `GET /api/customer/{id}` - Get customer by ID
- `GET /api/customer/search?searchTerm={term}` - Search customers
- `POST /api/customer` - Create new customer
- `PUT /api/customer/{id}` - Update customer
- `DELETE /api/customer/{id}` - Delete customer

### Call Management
- `POST /api/call/incoming` - Process incoming call
- `POST /api/call/{callId}/start` - Start call session
- `POST /api/call/{callId}/end` - End call session
- `GET /api/call/active` - Get active calls
- `POST /api/call/{callId}/notes` - Update call notes
- `GET /api/customer/{id}/call-history` - Get call history

### Voice Modulation
- `POST /api/call/{callId}/voice-modulation/start` - Enable accent conversion
- `POST /api/call/{callId}/voice-modulation/stop` - Disable accent conversion
- `POST /api/call/voice-modulation/convert` - Process voice conversion

### Testing
- `POST /api/call/simulate-incoming` - Simulate incoming call

## 🎮 Usage Guide

### 1. Starting the System
1. Ensure both backend and frontend are running
2. Open http://localhost:3000 in your browser
3. Wait for the "Connected to support system" notification

### 2. Testing Features
1. **Simulate Incoming Call**: Click the "Simulate Incoming Call" button
2. **Answer Call**: Click "Answer" on the incoming call notification
3. **Voice Modulation**: Toggle the "Accent Conversion" button during an active call
4. **End Call**: Click the red phone button to end the call

### 3. Customer Information
- Customer details appear automatically when calls are answered
- View call history, account type, and notes
- Search for customers using the search functionality

## 🧪 Testing

### Backend Testing
```bash
cd backend/CustomerSupportPortal.API
dotnet test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### Integration Testing
```bash
# Test API connectivity
curl http://localhost:5000/health

# Test database
curl http://localhost:5000/test/database

# Test voice modulation
curl http://localhost:5000/test/voice-modulation
```

## 🐛 Troubleshooting

### Common Issues

#### Backend Won't Start
1. **Check .NET SDK**: `dotnet --version`
2. **Check SQL Server**: Ensure LocalDB is installed
3. **Check Ports**: Ensure ports 5000/5001 are available
4. **Database Issues**: Delete and recreate database if needed

#### Frontend Won't Start
1. **Check Node.js**: `node --version` (should be 18+)
2. **Clear Cache**: `npm cache clean --force`
3. **Reinstall Dependencies**: `rm -rf node_modules && npm install`
4. **Check Environment**: Verify `.env` file exists and is correct

#### SignalR Connection Issues
1. **Check CORS**: Ensure frontend URL is in CORS configuration
2. **Check Firewall**: Ensure ports are not blocked
3. **Check Browser Console**: Look for WebSocket connection errors

#### Voice Modulation Not Working
1. **Check Microphone Permissions**: Browser needs microphone access
2. **Check HTTPS**: Some browsers require HTTPS for audio features
3. **Check Audio Devices**: Ensure input/output devices are available

### Error Messages

#### "Failed to connect to support system"
- Backend is not running or not accessible
- Check backend logs for errors
- Verify API URL in frontend environment variables

#### "Database connection failed"
- SQL Server is not running
- Connection string is incorrect
- Database doesn't exist (run migrations)

#### "Voice modulation unavailable"
- Audio processing service is not initialized
- Check NAudio dependencies
- Verify system audio capabilities

## 🚀 Deployment

### Backend Deployment (IIS)
1. **Publish Application**:
   ```bash
   dotnet publish -c Release -o ./publish
   ```

2. **Configure IIS**:
   - Create new application pool (.NET Core)
   - Create website pointing to publish folder
   - Configure HTTPS certificate

3. **Update Configuration**:
   - Update connection strings for production database
   - Configure CORS for production domain
   - Set logging levels appropriately

### Frontend Deployment (Nginx)
1. **Build Application**:
   ```bash
   npm run build
   ```

2. **Configure Nginx**:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           root /path/to/build;
           index index.html;
           try_files $uri $uri/ /index.html;
       }
       
       location /api {
           proxy_pass http://your-backend-server;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Docker Deployment
Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:80"
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
    depends_on:
      - database
      
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - REACT_APP_API_URL=http://localhost:5000
      
  database:
    image: mcr.microsoft.com/mssql/server:2019-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourPassword123!
    ports:
      - "1433:1433"
```

## 📈 Performance Optimization

### Backend Optimizations
- Enable response compression
- Implement caching strategies
- Use connection pooling
- Optimize database queries
- Enable HTTP/2

### Frontend Optimizations
- Code splitting with React.lazy()
- Image optimization
- Bundle analysis and optimization
- Service worker for caching
- CDN for static assets

## 🔒 Security Considerations

### Production Security
- **HTTPS Only**: Enforce HTTPS in production
- **Authentication**: Implement proper authentication
- **Authorization**: Role-based access control
- **Input Validation**: Validate all user inputs
- **Rate Limiting**: Implement API rate limiting
- **CORS**: Configure CORS properly
- **Headers**: Set security headers
- **Logging**: Implement audit logging

## 📝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Check the [Troubleshooting](#-troubleshooting) section
- Review API documentation at http://localhost:5000 (Swagger UI)
- Check browser console and network logs
- Verify environment configuration

---

**Built with ❤️ for efficient customer support operations**

### Quick Start Commands

```bash
# Clone and setup
git clone <repo-url> && cd CustomerSupportPortal

# Backend (Terminal 1)
cd backend/CustomerSupportPortal.API && dotnet run

# Frontend (Terminal 2)
cd frontend && npm install && npm run dev

# Open browser
open http://localhost:3000
```