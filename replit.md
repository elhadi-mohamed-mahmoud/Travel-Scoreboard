# TravelScore Application

## Overview

TravelScore is a multilingual travel scoring and tracking web application. Users authenticate via email or WhatsApp OTP verification, view their travel scores and trip counts on a personalized dashboard, and can contact support. Administrators have access to a panel for managing all users and updating their scores/travels.

The application follows a full-stack TypeScript architecture with a React frontend, Express backend, and PostgreSQL database using Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with CSS variables for theming, plus shadcn/ui component library
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers
- **Internationalization**: Custom context-based i18n supporting English, French, and Arabic (including RTL)
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage
- **Authentication**: Custom OTP-based authentication (email/WhatsApp) with session cookies
- **API Design**: RESTful endpoints with Zod schemas for request/response validation defined in shared/routes.ts

### Data Storage
- **Database**: PostgreSQL (required via DATABASE_URL environment variable)
- **Schema Location**: shared/models/auth.ts exports all tables
- **Tables**:
  - `users`: User profiles with score, travel count, admin flag, language preference
  - `sessions`: Session storage for express-session
  - `otpCodes`: Temporary OTP codes for authentication
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### Authentication Flow
- Passwordless OTP authentication via email or WhatsApp
- OTP codes stored in database with expiration
- Session-based authentication after OTP verification
- Admin role stored as boolean flag on user record

### Shared Code Structure
- **shared/schema.ts**: Re-exports all database models
- **shared/routes.ts**: API route definitions with Zod schemas for type-safe API contracts
- **shared/i18n.ts**: Translation strings for all supported languages

### Build Process
- Development: `npm run dev` runs tsx with hot reload
- Production build: Custom script at script/build.ts using esbuild for server and Vite for client
- Server bundling optimizes cold start by inlining commonly used dependencies

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via DATABASE_URL environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Session Storage
- **connect-pg-simple**: PostgreSQL-backed session store for express-session

### Authentication
- **SESSION_SECRET**: Required environment variable for session signing
- OTP delivery mechanism (email/WhatsApp) requires external service integration (not yet implemented in visible code)

### UI Component Library
- **shadcn/ui**: Pre-built accessible components using Radix UI primitives
- **Radix UI**: Headless UI primitives for dialogs, dropdowns, forms, etc.

### Development Tools
- **Vite**: Frontend build and dev server with HMR
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **TypeScript**: Full type safety across frontend and backend