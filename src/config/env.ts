import dotenv from 'dotenv';
import Joi from 'joi';

// Load environment variables
dotenv.config();

// Define the schema for environment variables
const envSchema = Joi.object({
  // Database
  DATABASE_URL: Joi.string().required(),
  
  // Server Configuration
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3001),
  APP_NAME: Joi.string().default('DrimLink'),
  FRONTEND_URL: Joi.string().uri().required(),
  
  // JWT Configuration
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('30d'),
  
  // Email Configuration
  EMAIL_USER: Joi.string().email().required(),
  EMAIL_APP_PASSWORD: Joi.string().min(16).required(),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: Joi.number().default(900000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: Joi.number().default(100),
  
  // File Upload
  MAX_FILE_SIZE: Joi.number().default(5242880), // 5MB
  UPLOAD_PATH: Joi.string().default('./uploads'),
  
  // CORS
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
  
  // Logging
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug').default('info'),
  LOG_FILE: Joi.string().default('logs/app.log'),
}).unknown();

// Validate environment variables
const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

// Export configuration object
export const config = {
  // Database
  database: {
    url: envVars.DATABASE_URL,
  },
  
  // Server
  server: {
    nodeEnv: envVars.NODE_ENV,
    port: envVars.PORT,
    appName: envVars.APP_NAME,
    frontendUrl: envVars.FRONTEND_URL,
  },
  
  // JWT
  jwt: {
    secret: envVars.JWT_SECRET,
    expiresIn: envVars.JWT_EXPIRES_IN,
    refreshExpiresIn: envVars.JWT_REFRESH_EXPIRES_IN,
  },
  
  // Email
  email: {
    user: envVars.EMAIL_USER,
    appPassword: envVars.EMAIL_APP_PASSWORD,
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    maxRequests: envVars.RATE_LIMIT_MAX_REQUESTS,
  },
  
  // File Upload
  upload: {
    maxFileSize: envVars.MAX_FILE_SIZE,
    uploadPath: envVars.UPLOAD_PATH,
  },
  
  // CORS
  cors: {
    origin: envVars.CORS_ORIGIN,
  },
  
  // Logging
  logging: {
    level: envVars.LOG_LEVEL,
    file: envVars.LOG_FILE,
  },
  
  // Convenience getters
  isDevelopment: envVars.NODE_ENV === 'development',
  isProduction: envVars.NODE_ENV === 'production',
  isTest: envVars.NODE_ENV === 'test',
};

// Export individual values for backward compatibility
export const {
  DATABASE_URL,
  NODE_ENV,
  PORT,
  APP_NAME,
  FRONTEND_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
  EMAIL_USER,
  EMAIL_APP_PASSWORD,
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS,
  MAX_FILE_SIZE,
  UPLOAD_PATH,
  CORS_ORIGIN,
  LOG_LEVEL,
  LOG_FILE,
} = envVars;

