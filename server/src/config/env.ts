import dotenv from 'dotenv';

dotenv.config();

type NodeEnv = 'development' | 'test' | 'production';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optionalEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.length > 0 ? value : fallback;
}

export const env = {
  nodeEnv: (optionalEnv('NODE_ENV', 'development') as NodeEnv),
  port: parseInt(optionalEnv('PORT', '5000'), 10),
  mongodbUri: requireEnv('MONGODB_URI'),
  jwtSecret: requireEnv('JWT_SECRET'),
  jwtExpiresIn: optionalEnv('JWT_EXPIRES_IN', '7d'),
  clientOrigin: optionalEnv('CLIENT_ORIGIN', 'http://localhost:5173'),
  resumeEncryptionKey: requireEnv('RESUME_ENCRYPTION_KEY'),
};
