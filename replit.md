# MegaConstrucciones HR System

## Overview

MegaConstrucciones is a comprehensive Human Resources management system designed for construction companies. The application provides a dual-interface system serving both employees and HR personnel with role-based access controls. Employees can manage their profiles, submit various types of requests (certificates, ID cards, vacation), and view payroll information. HR staff have additional capabilities including employee management, request approval workflows, and access to organizational statistics and analytics.

The system is built as a full-stack web application with a React frontend and Express.js backend, utilizing PostgreSQL for data persistence and implementing secure authentication through Replit's OAuth system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built with React 18 using TypeScript and implements a component-based architecture with the following key decisions:

- **UI Framework**: Uses shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with custom corporate branding variables and a neutral color scheme
- **State Management**: TanStack Query for server state management with custom query client configuration
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas for type-safe form management
- **Build Tool**: Vite for fast development and optimized production builds

The frontend implements role-based rendering where users see different dashboards based on their role (employee vs HR). The component structure separates UI components, form components, and page-level components for maintainability.

### Backend Architecture
The server-side uses Express.js with TypeScript and follows a modular architecture:

- **Framework**: Express.js with middleware for logging, JSON parsing, and error handling
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **File Storage**: Local file system with multer for handling image uploads
- **Session Management**: Express-session with PostgreSQL session store
- **API Design**: RESTful endpoints organized in a routes module with consistent error handling

The storage layer implements a repository pattern with interfaces for testability and follows separation of concerns between data access and business logic.

### Authentication & Authorization
- **Authentication Provider**: Replit OAuth integration with OpenID Connect
- **Session Management**: Server-side sessions stored in PostgreSQL with configurable TTL
- **Authorization**: Role-based access control (employee/hr) with middleware protection
- **Security**: HTTP-only cookies, secure session configuration, and CSRF protection

### Database Design
PostgreSQL database with the following schema design:

- **Users Table**: Core user information from OAuth provider
- **Employees Table**: Extended employee profiles with detailed HR information
- **Requests Table**: Employee requests with status tracking and approval workflows
- **Payroll Table**: Salary and payment information with period tracking
- **Sessions Table**: Server-side session storage for authentication

The schema uses UUID primary keys, proper foreign key relationships, and includes audit fields for tracking creation and modification times.

### File Management
- **Upload Handling**: Multer middleware for multipart form data
- **Storage Strategy**: Local filesystem storage with UUID-based filenames
- **File Validation**: MIME type checking and size limits (2MB max)
- **Security**: File type restrictions to images only

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL provider for cloud database hosting
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL adapter
- **Connect-pg-simple**: PostgreSQL session store for Express sessions

### Authentication Services
- **Replit OAuth**: Identity provider using OpenID Connect protocol
- **OpenID Client**: OAuth 2.0 and OpenID Connect client library

### Frontend Libraries
- **Radix UI**: Headless UI components for accessibility and behavior
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation library for runtime type checking
- **Date-fns**: Date manipulation and formatting utilities

### Development & Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking for both frontend and backend
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production builds

### Utility Libraries
- **Nanoid**: URL-safe unique string ID generator
- **Multer**: Multipart form data handling for file uploads
- **Class Variance Authority**: Utility for conditional CSS classes
- **CLSX**: Conditional className utility for React components