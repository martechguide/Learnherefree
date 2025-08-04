# Overview

This is a full-stack educational video learning platform built with React, Express, and PostgreSQL. The application provides structured learning through batches and subjects, with video content delivery and progress tracking. It features Replit OAuth authentication with email whitelist access control, ensuring only authorized users can access the learning materials.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the bundler
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit OAuth with OpenID Connect using Passport.js
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful API with role-based access control

## Database Design
- **ORM**: Drizzle with PostgreSQL dialect
- **Schema Structure**:
  - Users table for authentication (required for Replit Auth)
  - Sessions table for session storage (required for Replit Auth)
  - Email whitelist table for access control
  - Batches table for organizing learning content
  - Subjects table nested under batches
  - Videos table nested under subjects
  - User progress tracking table

## Authentication & Authorization
- **Primary Auth**: Replit OAuth integration with Google Sign-In
- **Access Control**: Email whitelist system - only approved emails can access content
- **Session Handling**: Server-side sessions with PostgreSQL storage
- **Route Protection**: Middleware-based authentication checks on all protected routes

## Content Management
- **Video Management - Hierarchical Structure**: Batches → Subjects → Videos
- **Video Integration**: YouTube video embedding with privacy-enhanced URLs and comprehensive protection system
- **Universal Protection System**: Standardized `VideoProtectionSystem` component applied to ALL video embeds automatically
- **Mandatory Implementation**: Every video embed MUST use `VideoProtectionSystem` for consistent blocking functionality
- **Transparent Protection**: All blocking patches are transparent by default with hover visibility (black 80% opacity on hover)
- **Full-Width Coverage**: Top blocker covers entire player width to prevent mobile "Y" visibility
- **Black Video ID Patch**: Bottom center patch remains permanently black to hide video ID numbers
- **Hover Feedback**: Interactive areas become visible on hover to show protection zones
- **Future-Proof Design**: All new video components automatically inherit protection when using the universal system
- **Responsive Design**: Protection patches adapt to mobile, tablet, and desktop viewports with percentage-based positioning
- **Progress Tracking**: User watch time and completion status tracking
- **Video Seeking Controls**: Custom forward/backward seeking with interactive timeline
- **Hover Controls**: Video controls appear on hover with play/pause, skip, and volume
- **Timeline Scrubbing**: Interactive seek bar for precise video navigation

## PDF & PPT Management System
- **Folder-Based Hierarchy**: Categories → Modules → Sections → Files (completely separate from video management)
- **Multi-Level Upload Support**: Files can be uploaded at any level (Category, Module, Section, or Individual)
- **Platform Integration**: Google Drive, OneDrive, Dropbox, Scribd, Canva, Direct Upload, HTML Embed
- **Enhanced File Form**: Unified `EnhancedFileForm` component with dynamic platform-specific placeholders
- **Canva Integration**: Full support for Canva PDF and PPT documents with proper embed URLs
- **File Upload**: Direct file upload capability alongside URL-based embedding
- **HTML Embed**: Custom HTML embed code support for specialized integrations
- **Content Management Style Navigation**: Folder-based navigation similar to video content management
- **Renamed Hierarchy**: Uses different naming (Categories vs Batches, Modules vs Courses, Sections vs Subjects) to avoid conflicts
- **Independent Operation**: PDF/PPT system operates completely independently from video content system
- **Fresh Data Architecture**: All old PDF data cleared, fresh structure implemented (August 2025)
- **English Interface**: Complete language conversion from Hindi to English across all File Management components (August 2025)



## Development Environment
- **Build System**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **Hot Reload**: Vite dev server with HMR for development
- **Database Migrations**: Drizzle Kit for schema management

# External Dependencies

## Core Services
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Authentication Provider**: Replit OAuth service
- **Video Content**: YouTube (embedded via privacy-enhanced nocookie domain)

## Key Libraries
- **UI Framework**: React 18 with TypeScript
- **Backend Framework**: Express.js with TypeScript
- **Database**: Drizzle ORM with Neon PostgreSQL driver
- **Authentication**: Passport.js with OpenID Connect strategy
- **Form Validation**: Zod schema validation
- **Styling**: Tailwind CSS with Radix UI components
- **State Management**: TanStack Query for API state

## Development Tools
- **Bundler**: Vite with React plugin
- **Type Checking**: TypeScript compiler
- **CSS Processing**: PostCSS with Tailwind and Autoprefixer
- **Development Server**: Express with Vite middleware integration

## Environment Requirements
- Node.js runtime with ES modules support
- PostgreSQL database connection
- Replit environment variables for OAuth configuration
- Session secret for secure session management