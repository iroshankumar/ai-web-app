# Quickit E-commerce App

## Overview

Quickit is a multi-role e-commerce mobile application built with Expo/React Native for the frontend and Express.js for the backend. The app supports three distinct user roles—Customer, Seller (Client), and Admin—each with completely different navigation structures and feature sets. The platform enables quick commerce functionality where customers can browse and purchase products, sellers can manage their inventory and orders, and admins can oversee the entire platform.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Expo SDK 54 with React Native 0.81
- **Navigation**: React Navigation v7 with role-based routing
  - Customer: Bottom tab navigator (4 tabs + floating cart FAB)
  - Seller/Client: Bottom tab navigator (4 tabs)
  - Admin: Drawer navigator
- **State Management**: TanStack React Query for server state
- **Styling**: React Native StyleSheet with centralized theme constants
- **Animations**: React Native Reanimated for smooth interactions
- **UI Components**: Custom themed components with dark/light mode support

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: Express-session for authentication state
- **API Pattern**: RESTful endpoints under `/api/*` prefix

### Authentication System
- Session-based authentication stored server-side
- Role-based access control (customer, client, admin)
- Role selection during initial sign-up flow
- Persistent auth state via AsyncStorage on client

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Managed via drizzle-kit in `migrations/` directory
- **Key Entities**: Users, Products, Categories, Orders, OrderItems, Reviews, Addresses, CartItems, DeliveryPinCodes

### Path Aliases
- `@/` maps to `./client/` for frontend imports
- `@shared/` maps to `./shared/` for shared types and schemas

### Build Configuration
- Development: Concurrent Expo and Express servers via npm scripts
- Production: Static web build with bundled server

## External Dependencies

### Database
- PostgreSQL (required, connection via DATABASE_URL environment variable)

### Core Libraries
- **expo**: Mobile app framework and build tooling
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **react-navigation**: Navigation framework (native-stack, bottom-tabs, drawer)
- **react-native-reanimated**: Animation library
- **express-session**: Server-side session management
- **zod**: Schema validation (with drizzle-zod integration)

### UI Libraries
- **expo-blur**: Blur effects for iOS tab bars
- **expo-image**: Optimized image loading
- **@expo/vector-icons**: Icon sets (Feather icons used throughout)
- **react-native-gesture-handler**: Touch gesture handling
- **react-native-safe-area-context**: Safe area insets

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `EXPO_PUBLIC_DOMAIN`: API server domain for client requests
- `SESSION_SECRET`: Secret key for session encryption (optional, has default)