# YPD Budget Tracker - Claude Development Instructions

## 🎯 Core Development Principles

### Single Responsibility Principle (SRP)
Ensure all code is implemented with Single Responsibility Principle - each component, function, and module should have one clear purpose.

## 📋 Project Context

**Project**: YPD Budget Tracker - Personal Finance Management Application  
**Target Audience**: Indian users with INR currency support  
**Tech Stack**: React + TypeScript + Node.js + PostgreSQL  
**Architecture**: Full-stack web application with REST API

## 🛠 Development Guidelines

### Code Quality Standards
- **Follow existing patterns**: Always examine similar components before implementing new features
- **TypeScript first**: Use proper typing for all new code
- **Error handling**: Implement comprehensive error handling and user feedback
- **Security**: Never expose sensitive data, always validate inputs
- **Performance**: Optimize for mobile and low-bandwidth scenarios

### File Organization
```
client/src/components/
├── Charts/          # Chart.js visualizations
├── Common/          # Reusable UI components
├── Dashboard/       # Dashboard-specific components  
├── Forms/           # All form-related components
└── Layout/          # Layout and navigation components
```

### Testing Requirements
- Run `npm test` before completing any significant changes
- Run `npm run lint` to ensure code quality
- Test both frontend and backend functionality
- Verify responsive design on different screen sizes

### Database Operations
- Use parameterized queries to prevent SQL injection
- Follow existing migration patterns in `server/database/migrations/`
- Update schema.sql when adding new tables/columns
- Test database operations thoroughly

## 🎨 UI/UX Guidelines

### Design System
- **Colors**: Follow Indian financial app conventions
- **Currency**: Always display amounts in INR (₹) format
- **Mobile-first**: Design for smartphones as primary device
- **Accessibility**: Ensure proper contrast and keyboard navigation

### Component Patterns
- Use existing Tailwind CSS classes and patterns
- Follow Headless UI components for modals and dropdowns
- Implement loading states for all async operations
- Show success/error feedback using react-hot-toast

## 🔧 Feature Implementation Guidelines

### Transaction Management
- Categorize transactions appropriately
- Implement real-time balance calculations
- Support filtering and search functionality
- Handle bulk operations efficiently

### Savings Goals (Future Expenses)
- Calculate progress in real-time
- Show visual progress indicators
- Handle monthly contribution calculations
- Support goal modification and deletion

### Recurring Transactions
- Flexible scheduling (any day of month)
- Easy integration with monthly tracker
- Support both automatic and manual payment types
- Proper validation for recurring patterns

### API Development
- RESTful endpoints with proper HTTP status codes
- Input validation using Joi or express-validator
- Proper error responses with meaningful messages
- Authentication middleware for protected routes

## 🔒 Security Requirements

### Authentication & Authorization
- JWT-based authentication
- Password hashing with bcryptjs
- Session management
- Protected route middleware

### Data Protection
- Validate all inputs server-side
- Sanitize user data
- Use parameterized queries
- Never log sensitive information

### Production Security
- Rate limiting enabled in production
- Helmet.js security headers
- CORS properly configured
- Environment variables for secrets

## 📊 Performance Optimization

### Frontend
- Lazy load components when possible
- Optimize chart rendering
- Minimize bundle size
- Implement proper caching strategies

### Backend
- Database query optimization
- Connection pooling
- Response compression
- Efficient pagination

## 🚀 Development Workflow

### Before Starting
1. Understand the existing codebase structure
2. Check similar implementations for patterns
3. Plan the feature with proper component breakdown

### During Development
1. Follow SRP for all new code
2. Write TypeScript interfaces/types first
3. Implement comprehensive error handling
4. Test functionality thoroughly

### Before Completion
1. Run all tests: `npm test`
2. Check linting: `npm run lint`
3. Build successfully: `npm run build`
4. Verify responsive design
5. Test error scenarios

## 💡 Common Patterns

### Redux State Management
- Use RTK Query for API calls
- Follow existing slice patterns
- Implement proper loading states
- Handle errors consistently

### Form Handling
- Use react-hook-form for complex forms
- Implement proper validation
- Show user-friendly error messages
- Support form reset and initial values

### API Integration
- Use axios with proper error handling
- Implement loading states
- Show user feedback for all operations
- Handle network errors gracefully

## 🎯 Feature-Specific Guidelines

### Charts & Visualization
- Use Chart.js with react-chartjs-2
- Implement responsive chart sizing
- Show meaningful data insights
- Handle empty data states

### Financial Calculations
- Use proper decimal handling for currency
- Implement accurate percentage calculations
- Round amounts appropriately for display
- Validate numeric inputs thoroughly

### Date Handling
- Use date-fns for date operations
- Support Indian financial year (April-March)
- Implement proper date filtering
- Handle timezone considerations

## ⚠ Important Restrictions

### File Creation
- NEVER create files unless absolutely necessary
- ALWAYS prefer editing existing files
- NEVER create documentation files unless explicitly requested
- Follow existing file organization patterns

### Code Standards
- No console.log in production code
- No hardcoded values - use constants or config
- No direct DOM manipulation in React
- No inline styles - use Tailwind classes

### Database
- No direct SQL in components - use models/controllers
- No SQL injection vulnerabilities
- No unvalidated database operations
- Follow existing migration patterns

## 🔍 Testing Strategy

### Unit Tests
- Test utility functions thoroughly
- Mock external dependencies
- Test error conditions
- Verify edge cases

### Integration Tests
- Test API endpoints
- Verify database operations
- Test authentication flows
- Check form submissions

### Manual Testing
- Test on different screen sizes
- Verify user workflows
- Check error handling
- Test performance with realistic data

## 🚨 Common Issues & Solutions

### TypeScript Errors
- Ensure proper type definitions
- Use existing types when possible
- Don't use 'any' - create proper interfaces
- Check compatibility with React Scripts

### Database Issues
- Check connection string in .env
- Verify database schema is up to date
- Use proper transaction handling
- Test query performance

### Performance Issues
- Optimize re-renders with React.memo
- Use proper dependency arrays in useEffect
- Implement debouncing for search/filter
- Optimize database queries

---

**Remember**: This is a financial application handling sensitive user data. Security, accuracy, and user experience are paramount. Always test thoroughly and follow best practices.