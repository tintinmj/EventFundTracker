# Event Donation Tracker

## Overview

This is a full-stack donation management system built with React, Express, and PostgreSQL. The application enables organizations to track donations, manage contributor information, and send automated WhatsApp notifications to donors. It features a modern, responsive interface built with shadcn/ui components and provides comprehensive donation tracking and reporting capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API with JSON responses
- **Error Handling**: Centralized error handling middleware
- **Logging**: Custom request/response logging with timing

### Data Storage
- **Database**: PostgreSQL using Neon serverless database
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Connection**: Connection pooling with @neondatabase/serverless
- **Tables**: Contributors and contributions with proper foreign key relationships and indexes

### Database Schema
- **Contributors**: Stores donor information (name, phone, address) with phone number validation
- **Contributions**: Tracks donations with bill numbers, amounts, dates, and contributor relationships
- **Indexes**: Optimized queries with indexes on phone numbers, names, contributor IDs, years, and dates

### Authentication & Validation
- **Input Validation**: Zod schemas for runtime type checking and validation
- **Phone Validation**: Indian phone number format validation (10-digit numbers starting with 6-9)
- **Form Validation**: Client-side validation with server-side verification

### External Dependencies

- **WhatsApp Integration**: Twilio API for sending donation acknowledgment messages
- **Database**: Neon PostgreSQL serverless database
- **UI Components**: Radix UI primitives for accessible components
- **Build Tools**: Vite for development and production builds with HMR support
- **Development**: Replit-specific plugins for enhanced development experience

### Key Features
- **Donation Tracking**: Complete donation lifecycle management with bill number generation
- **Contributor Management**: Search, filter, and manage donor information
- **WhatsApp Notifications**: Automated thank-you messages sent via Twilio
- **Real-time Updates**: Live dashboard with today's statistics and recent donations
- **Export Functionality**: Data export capabilities for reporting
- **Responsive Design**: Mobile-first responsive interface
- **Type Safety**: End-to-end TypeScript with shared types between client and server