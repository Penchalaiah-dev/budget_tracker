# YPD Budget Tracker - Development Setup Guide

## 📋 Project Overview

YPD Budget Tracker is a comprehensive personal finance management application built specifically for Indian users. The application features transaction tracking, savings goals management, and recurring transaction automation with Indian Rupee (₹) support.

**Tech Stack:**
- **Frontend**: React 18.2, TypeScript, Redux Toolkit, Tailwind CSS, Chart.js
- **Backend**: Node.js, Express.js, PostgreSQL
- **Authentication**: Passport.js with JWT
- **Testing**: Jest, Supertest
- **Tools**: ESLint, Concurrently, Nodemon

## 🚀 Quick Setup

### Prerequisites
- **Node.js**: >= 18.0.0
- **PostgreSQL**: Latest stable version
- **Git**: For version control

### 1. Install Dependencies
```bash
npm run install:all
```
This installs dependencies for both root and client projects.

### 2. Environment Configuration
```bash
cp .env.example .env
```

Configure your `.env` file:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/budget_tracker
JWT_SECRET=your-secure-jwt-secret-key
NODE_ENV=development
CLIENT_URL=http://localhost:3000
PORT=3001
```

### 3. Database Setup
```bash
# Create PostgreSQL database
createdb budget_tracker

# Initialize schema and seed data
npm run db:setup
```

### 4. Start Development
```bash
npm run dev
```

## 🌐 Application Access

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api (when implemented)

## 📁 Project Structure

```
budget_tracker/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── Charts/     # Chart visualization components
│   │   │   ├── Common/     # Shared components
│   │   │   ├── Dashboard/  # Dashboard-specific components
│   │   │   ├── Forms/      # Form components
│   │   │   └── Layout/     # Layout components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   ├── store/          # Redux store and slices
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Node.js backend application
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── database/           # Database schema and migrations
│   ├── middleware/         # Express middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── scripts/            # Database scripts
│   └── utils/              # Server utilities
├── prompts_executed/       # Development history
└── package.json
```

## 🛠 Available Scripts

### Root Level Commands
- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build client for production
- `npm start` - Start production server
- `npm run db:setup` - Initialize database schema
- `npm run db:seed` - Seed database with initial data
- `npm test` - Run test suite
- `npm run lint` - Run ESLint on server code
- `npm run install:all` - Install all dependencies

### Client Commands (in client/ directory)
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run client tests

### Server Commands
- `npm run server:dev` - Start server with nodemon
- `npm run client:dev` - Start client development server

## 🔧 Development Workflow

### Adding New Features
1. Create feature branch: `git checkout -b feature/feature-name`
2. Implement changes following SRP (Single Responsibility Principle)
3. Test thoroughly using `npm test`
4. Run linting: `npm run lint`
5. Build and verify: `npm run build`

### Database Changes
1. Create migration file in `server/database/migrations/`
2. Update schema.sql if needed
3. Run `npm run db:setup` to apply changes
4. Update seed data if necessary

### Code Quality Guidelines
- Follow Single Responsibility Principle (SRP)
- Use TypeScript for type safety
- Write comprehensive tests
- Follow existing code conventions
- Use meaningful commit messages

## 🚨 Troubleshooting

### Common Issues

**Port Already in Use:**
```bash
# Kill processes on ports 3000 and 3001
npx kill-port 3000 3001
```

**Database Connection Issues:**
- Verify PostgreSQL is running
- Check DATABASE_URL in .env file
- Ensure database exists: `createdb budget_tracker`

**Module Not Found Errors:**
```bash
# Clean install all dependencies
rm -rf node_modules client/node_modules
npm run install:all
```

**TypeScript Errors:**
- Ensure TypeScript version is 4.9.5 (React Scripts compatibility)
- Clear TypeScript cache: `npx tsc --build --clean`

### Environment Variables
Required environment variables for development:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Set to 'development'
- `CLIENT_URL` - Frontend URL (default: http://localhost:3000)
- `PORT` - Backend port (default: 3001)

## 📊 Key Features

### Transaction Management
- Monthly transaction tracking with categories
- Real-time balance calculations
- Transaction filtering and search

### Savings Goals (Future Expenses)
- Set and track financial goals
- Visual progress indicators
- Automatic monthly contribution calculations

### Recurring Transactions
- Automated regular payment setup
- Flexible scheduling options
- Integration with monthly tracking

### Dashboard & Analytics
- Financial overview and insights
- Chart visualizations
- Monthly and yearly comparisons

## 🔒 Security Features

- Helmet.js security headers
- Rate limiting in production
- JWT-based authentication
- Input validation and sanitization
- CORS configuration

## 🧪 Testing

Run the complete test suite:
```bash
npm test
```

Test specific components:
```bash
# Backend tests
cd server && npm test

# Frontend tests
cd client && npm test
```

## 📈 Production Deployment

### Build Process
```bash
npm run build
```

### Environment Configuration
- Set `NODE_ENV=production`
- Configure production database
- Set secure JWT_SECRET
- Configure CORS for production domain

### Performance Optimizations
- Gzip compression enabled
- Rate limiting configured
- Database query optimization
- Asset minification and bundling

---

**Development Status**: ✅ Ready for development
**Latest Version**: 0.6 (Enhanced Data Management)
**Node.js Required**: >= 18.0.0