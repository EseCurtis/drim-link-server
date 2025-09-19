# DrimLink Backend Server

A comprehensive Node.js backend server built with Express, Prisma, and TypeScript.

## Features

- 🔐 **Authentication & Authorization** - JWT-based auth with role-based access control
- 📧 **Email Service** - Nodemailer with Google Apps password integration
- 🗄️ **Database** - Prisma ORM with PostgreSQL
- 🛡️ **Security** - Helmet, CORS, rate limiting, input validation
- 📝 **Logging** - Winston logger with file and console output
- 🏗️ **Architecture** - Domain-driven design with service/controller/routes pattern
- ✅ **Validation** - Express-validator with comprehensive input validation
- 🚀 **Performance** - Compression, caching, and optimization

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **Email**: Nodemailer
- **Validation**: Express-validator
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

## Project Structure

```
server/
├── src/
│   ├── config/          # Configuration files
│   ├── domains/         # Domain-specific modules
│   │   ├── user/        # User domain
│   │   └── post/        # Post domain
│   ├── lib/             # Shared utilities
│   ├── middleware/      # Express middleware
│   └── index.ts         # Application entry point
├── prisma/              # Database schema and migrations
├── logs/                # Log files
└── uploads/             # File uploads
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/drimlink_db"
   
   # Server
   NODE_ENV="development"
   PORT=3001
   APP_NAME="DrimLink"
   FRONTEND_URL="http://localhost:3000"
   
   # JWT
   JWT_SECRET="your-super-secret-jwt-key"
   
   # Email (Google Apps Password)
   EMAIL_USER="your-email@gmail.com"
   EMAIL_APP_PASSWORD="your-16-character-app-password"
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed database (optional)
   npm run db:seed
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/change-password` - Change password
- `POST /api/users/forgot-password` - Request password reset

### Posts
- `GET /api/posts` - Get posts with pagination and filters
- `GET /api/posts/featured` - Get featured posts
- `GET /api/posts/:id` - Get post by ID
- `GET /api/posts/slug/:slug` - Get post by slug
- `POST /api/posts` - Create new post (authenticated)
- `PUT /api/posts/:id` - Update post (authenticated)
- `DELETE /api/posts/:id` - Delete post (authenticated)

### Health Check
- `GET /health` - Server health status

## Google Apps Password Setup

1. Enable 2-Factor Authentication on your Google account
2. Go to Google Account settings
3. Navigate to Security → App passwords
4. Generate a new app password for "Mail"
5. Use this 16-character password in your `EMAIL_APP_PASSWORD` environment variable

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `NODE_ENV` | Environment (development/production) | No | development |
| `PORT` | Server port | No | 3001 |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `EMAIL_USER` | Gmail address | Yes | - |
| `EMAIL_APP_PASSWORD` | Google App Password | Yes | - |
| `FRONTEND_URL` | Frontend application URL | Yes | - |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License

