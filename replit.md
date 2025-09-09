# SpaceBot AI - Chatbot Management System

## Overview

SpaceBot AI is a comprehensive chatbot management platform that enables users to create, train, and deploy AI-powered chatbots with WordPress and Jivo integrations. The system provides a membership-based text bot solution with advanced training capabilities, real-time chat interfaces, and detailed analytics. Built with a modern full-stack architecture, it offers a space-themed user experience with comprehensive bot lifecycle management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI components with custom shadcn/ui implementation
- **Styling**: Tailwind CSS with a custom space-themed dark mode design system
- **State Management**: React Query (@tanstack/react-query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Component Structure**: Modular component architecture with reusable UI components

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: OpenID Connect (OIDC) with Replit Auth integration using Passport.js
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful API with comprehensive error handling and logging middleware

### Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon Database
- **ORM**: Drizzle ORM with schema-first approach
- **Session Store**: PostgreSQL sessions table using connect-pg-simple
- **Database Schema**: Normalized structure with users, bots, bot_qnas, bot_conversations, and sessions tables
- **Migrations**: Drizzle Kit for database migrations and schema management

### Authentication and Authorization
- **Authentication Provider**: Replit OIDC integration
- **Session Management**: Server-side sessions stored in PostgreSQL
- **Authorization**: User-based resource ownership with middleware protection
- **Security**: HTTP-only cookies with secure session configuration

### External Dependencies
- **Database Hosting**: Neon Database (PostgreSQL)
- **Authentication**: Replit OIDC service
- **UI Components**: Radix UI primitives
- **Development**: Vite with HMR and TypeScript support
- **Deployment**: Designed for Replit hosting environment

## External Dependencies

- **@neondatabase/serverless**: PostgreSQL connection for serverless environments
- **drizzle-orm**: Type-safe database ORM with PostgreSQL support
- **drizzle-kit**: Database migration and schema management tool
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing
- **react-hook-form**: Performant form handling with validation
- **zod**: TypeScript-first schema validation
- **tailwindcss**: Utility-first CSS framework
- **express**: Node.js web framework
- **passport**: Authentication middleware
- **openid-client**: OIDC authentication client
- **connect-pg-simple**: PostgreSQL session store
- **vite**: Fast build tool and development server