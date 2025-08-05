# HOA Property Management SaaS Platform

A comprehensive Property Management SaaS platform designed to simplify and digitize HOA (Homeowners Association) operations. The platform streamlines communication, requests, and workflows between homeowners, board members, and vendors.

## Features

### Core Features
- **User Roles & Authentication**: Secure login with Homeowner, Board Member, and Vendor roles
- **Homeowner Portal**: Announcements, payments, maintenance requests, documents, surveys
- **Board Member Dashboard**: Architectural reviews, financial reports, surveys, announcements
- **Vendor Interface**: Bid submission, contract management, documentation upload
- **Cross-Device Accessibility**: Responsive web design with real-time data sync

### Bonus Features
- Push/email notifications
- Community calendar
- AI-based vendor suggestions
- Document signing integration

## Tech Stack
- **Frontend**: React with TypeScript, Tailwind CSS
- **Backend**: Node.js with Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt
- **Real-time**: Socket.io
- **File Storage**: AWS S3 (configurable)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

3. Run database migrations:
   ```bash
   npm run db:migrate
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure
```
├── client/          # React frontend
├── server/          # Node.js backend
├── shared/          # Shared types and utilities
└── docs/           # Documentation
```