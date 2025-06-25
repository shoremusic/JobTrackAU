# Job Application Tracker

## Overview

This is a full-stack job application tracking system built with React, Node.js, Express, and PostgreSQL. The application helps users manage their job search process by tracking applications, managing CVs, maintaining contacts, and providing analytics insights. The system features a modern UI with drag-and-drop Kanban boards, calendar integration, and AI-powered job description parsing.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **Drag & Drop**: dnd-kit for Kanban board functionality
- **Forms**: React Hook Form with Zod validation
- **Theme**: next-themes for light/dark mode support

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **File Uploads**: Multer for CV and document handling
- **Build Tool**: Vite for frontend bundling, esbuild for backend

### Database Schema
The application uses PostgreSQL with the following core entities:
- **Users**: Authentication and user management
- **Jobs**: Job applications with status tracking
- **Tags**: Categorization system for jobs
- **Job-Tag Relations**: Many-to-many relationship
- **CVs**: Document management for resumes
- **Contacts**: Professional network management
- **Events**: Calendar and interview scheduling
- **AI Content**: Cached AI-generated content

## Key Components

### Job Management
- **Job Tracking**: Comprehensive job application lifecycle management
- **Status Pipeline**: Configurable statuses (to-apply, applied, interviewing, etc.)
- **Kanban Board**: Drag-and-drop interface for status updates
- **URL Parsing**: AI-powered job description extraction from URLs
- **Tag System**: Flexible categorization and filtering

### Document Management
- **CV Storage**: Upload and manage multiple resume versions
- **File Handling**: PDF and DOCX support with 10MB limit
- **Version Control**: Track different CV versions for different applications

### Analytics & Insights
- **Application Funnel**: Visual representation of application pipeline
- **Status Distribution**: Charts showing application status breakdown
- **Timeline Tracking**: Historical view of application progress
- **Success Metrics**: Conversion rates and performance indicators

### Calendar Integration
- **Event Management**: Interview scheduling and deadline tracking
- **Calendar View**: Monthly/weekly view of job-related events
- **Reminder System**: Notifications for upcoming deadlines

### Interview Preparation
- **Mock Sessions**: Practice interviews with different question types
- **Question Bank**: Behavioral, technical, and case study questions
- **Progress Tracking**: Session completion and performance metrics
- **Timer System**: Real-time session duration tracking
- **Answer Recording**: Save and review practice responses

## Data Flow

1. **User Authentication**: Session-based authentication with user context
2. **Job Creation**: Manual entry or AI-assisted parsing from job URLs
3. **Status Management**: Drag-and-drop updates trigger database changes
4. **File Uploads**: Documents stored with metadata in database
5. **Analytics Processing**: Real-time calculation of metrics and charts
6. **Calendar Events**: Bidirectional sync with job application timeline

## External Dependencies

### Core Dependencies
- **Database**: PostgreSQL via Neon Database serverless
- **AI Integration**: OpenAI GPT-4o for job description parsing and tag suggestions
- **UI Components**: Radix UI primitives for accessible components
- **Icons**: Material Icons and Lucide React
- **Fonts**: Inter font family from Google Fonts

### Development Tools
- **TypeScript**: Full type safety across frontend and backend
- **Vite**: Fast development server with HMR
- **PostCSS**: CSS processing with Tailwind
- **ESLint/Prettier**: Code formatting and linting (configured via replit)

## Deployment Strategy

### Development Environment
- **Platform**: Replit with Node.js 20 runtime
- **Database**: Automatic PostgreSQL 16 provisioning
- **Development Server**: Concurrent frontend (Vite) and backend (tsx) processes
- **Port Configuration**: Backend on port 5000, frontend dev server proxied

### Production Build
- **Frontend**: Vite build generates optimized static assets
- **Backend**: esbuild bundles server code for Node.js runtime
- **Static Serving**: Express serves built frontend from dist/public
- **Environment**: Production environment variables for database and API keys

### Deployment Configuration
- **Target**: Replit Autoscale deployment
- **Build Command**: `npm run build` (builds both frontend and backend)
- **Start Command**: `npm run start` (runs production server)
- **Health Check**: Server responds on port 5000 with static file serving

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

✓ Integrated PostgreSQL database with full CRUD operations
✓ Replaced in-memory storage with DatabaseStorage class
✓ Fixed database query syntax issues for PostgreSQL compatibility
✓ Successfully migrated all data models to persistent storage
✓ Application now maintains data between sessions
✓ Implemented comprehensive interview preparation module
✓ Added mock interview scenarios with question management
✓ Created session tracking and progress monitoring
✓ Built interactive interview practice interface
✓ Fixed AI content creation database constraints with proper timestamp handling
✓ Resolved AI Insights Job Summary superficial error by correcting API request format
✓ Fixed Calendar page loading issue by adding missing database query imports
✓ Implemented company logo functionality with web image lookup service
✓ Added comprehensive contacts management system with company logo integration
✓ Fixed CV upload functionality with proper PDF and DOCX text extraction
✓ Added pdf-parse and mammoth libraries for document content parsing

## Changelog

- June 25, 2025: Initial setup completed
- June 25, 2025: PostgreSQL database integration completed - all APIs working with persistent storage