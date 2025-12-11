# SevaHub - Organ Donation & Volunteer Platform

## Overview
A full-stack organ donation and volunteer matching platform that connects helpers (volunteers and organ donors) with people in need. The platform uses Replit Auth for authentication and Neon PostgreSQL for data persistence.

## Purpose
Enable users to:
- Register as volunteers or organ donors to help others
- Submit help requests for volunteer support or organ donations
- Receive automatic matching with compatible helpers in their area
- Get real-time alerts when matches are found

## Current State
- **Authentication**: Complete with Replit Auth
- **Database**: Neon PostgreSQL with users, volunteers, donors, needy requests, events, and alerts tables
- **Frontend**: Landing page, role selection, registration forms, and dashboards
- **Backend**: All API endpoints for CRUD operations, matching logic, and alert generation

## Project Architecture

### Directory Structure
```
├── client/src/           # React frontend
│   ├── components/       # Reusable UI components
│   ├── pages/           # Route pages (landing, dashboard, registration forms)
│   ├── hooks/           # Custom React hooks
│   └── lib/             # Utilities (queryClient, etc.)
├── server/              # Express backend
│   ├── index.ts         # Server entry point
│   ├── routes.ts        # API route definitions
│   ├── storage.ts       # Database operations
│   └── replitAuth.ts    # Authentication middleware
├── shared/              # Shared code between frontend/backend
│   └── schema.ts        # Drizzle ORM schema and Zod types
└── design_guidelines.md # UI/UX design specifications
```

### Key Technologies
- **Frontend**: React, TypeScript, TanStack Query, Wouter, Tailwind CSS, Shadcn UI
- **Backend**: Express, Neon PostgreSQL, Drizzle ORM
- **Auth**: Replit OpenID Connect

### Database Schema
- `users` - Authenticated users with roles (volunteer, donor, needy)
- `volunteers` - Volunteer registration data (name, availability, support types)
- `donors` - Donor registration data (name, donation types, blood type)
- `needyRequests` - Help requests from users seeking assistance
- `events` - Events connecting helpers with those in need
- `alerts` - Match notifications sent to helpers

## User Flows
1. **Landing Page** → Login with Replit → **Role Selection**
2. **Volunteer Path**: Register as volunteer → Dashboard with alerts
3. **Donor Path**: Register as donor → Dashboard with alerts
4. **Needy Path**: Submit help request → Dashboard with matching progress

## Recent Changes
- Renamed app from "LifeLink" to "SevaHub"
- Removed email/OTP verification functionality
- Integrated with user's Neon database (NEON_DATABASE_URL)
- Fixed age field validation in needy request form

## User Preferences
- Healthcare-focused design with professional yet warm aesthetic
- Dark mode support
- Mobile-responsive layouts
