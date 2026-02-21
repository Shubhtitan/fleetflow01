# FleetFlow - Fleet Management System

A modern, role-based fleet management application built with React, TypeScript, and Tailwind CSS.

## Features

### Role-Based Access Control
- **Admin/Manager**: Full access to all features, can manage requests from users
- **Dispatcher**: Access to Dashboard, Vehicles, Drivers, and Trips management
- **Driver**: Personal dashboard, view assigned trips, submit requests to management

### Core Modules
- **Dashboard**: Real-time fleet overview with KPIs and status tracking
- **Vehicle Registry**: Manage fleet vehicles, track status and maintenance
- **Trip Dispatcher**: Create, assign, and track trips with cargo management
- **Maintenance**: Schedule and track vehicle maintenance logs
- **Fuel & Expenses**: Monitor fuel consumption and costs
- **Drivers**: Manage driver profiles, licenses, and safety scores
- **Analytics**: Fleet performance insights and reporting
- **Requests**: User request system for leave, vehicle changes, etc.

### User Management
- Secure login with username/password authentication
- User registration with role selection
- Unique accounts with personalized dashboards

## Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Manager | `john.manager` | `john@123` |
| Dispatcher | `sarah.dispatch` | `sarah@123` |
| Driver | `mike.driver` | `mike@123` |

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - UI component library
- **React Router** - Client-side routing
- **TanStack Query** - Data fetching and caching
- **Lucide React** - Icon library

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/Maneesh1808/chic-connect-forge.git

# Navigate to project directory
cd chic-connect-forge

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:8080`

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
npm run test     # Run tests
```

## Project Structure

```
src/
├── components/     # Reusable UI components
│   └── ui/         # shadcn/ui components
├── context/        # React context (FleetContext)
├── data/           # Mock data
├── hooks/          # Custom React hooks
├── lib/            # Utility functions
├── pages/          # Page components
├── test/           # Test files
└── types/          # TypeScript type definitions
```

## License

MIT License
