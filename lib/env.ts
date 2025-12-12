/**
 * Environment variable validation and type-safe access
 * Ensures all required environment variables are present at runtime
 */

/**
 * Validates that a required environment variable exists
 * @param {string} key - Environment variable key
 * @param {string} [defaultValue] - Optional default value
 * @returns {string} The environment variable value
 * @throws {Error} If the variable is missing and no default is provided
 */
function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}\n` +
      `Please add it to your .env file.`
    );
  }
  
  return value;
}

/**
 * Validates optional environment variable
 * @param {string} key - Environment variable key
 * @param {string} [defaultValue] - Optional default value
 * @returns {string | undefined} The environment variable value or undefined
 */
function getOptionalEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] || defaultValue;
}

/**
 * Validated environment variables
 * All required variables are checked at module load time
 */
export const env = {
  // Database
  DATABASE_URL: getEnv("DATABASE_URL"),
  
  // GitHub OAuth
  GITHUB_CLIENT_ID: getEnv("GITHUB_CLIENT_ID"),
  GITHUB_CLIENT_SECRET: getEnv("GITHUB_CLIENT_SECRET"),
  
  // Better Auth
  BETTER_AUTH_URL: getEnv("BETTER_AUTH_URL", "http://localhost:3000"),
  BETTER_AUTH_SECRET: getEnv("BETTER_AUTH_SECRET"),
  
  // Application URLs
  NEXT_PUBLIC_APP_URL: getEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
  NEXT_PUBLIC_APP_BASE_URL: getEnv("NEXT_PUBLIC_APP_BASE_URL", "http://localhost:3000"),
  
  // Pinecone Vector Database
  PINECONE_DB_API_KEY: getEnv("PINECONE_DB_API_KEY"),
  
  // Google AI (Gemini)
  GOOGLE_GENERATIVE_AI_API_KEY: getEnv("GOOGLE_GENERATIVE_AI_API_KEY"),
  
  // Polar.sh (Optional - for subscription management)
  POLAR_ACCESS_TOKEN: getOptionalEnv("POLAR_ACCESS_TOKEN"),
  POLAR_WEBHOOK_SECRET: getOptionalEnv("POLAR_WEBHOOK_SECRET"),
  POLAR_SUCCESS_URL: getOptionalEnv("POLAR_SUCCESS_URL", "http://localhost:3000/dashboard/subscription?success=true"),
  
  // Inngest (Optional - for background jobs)
  INNGEST_EVENT_KEY: getOptionalEnv("INNGEST_EVENT_KEY"),
  INNGEST_SIGNING_KEY: getOptionalEnv("INNGEST_SIGNING_KEY"),
  
  // Node Environment
  NODE_ENV: getEnv("NODE_ENV", "development"),
} as const;

/**
 * Validates all required environment variables are present
 * Call this at application startup to fail fast if configuration is missing
 */
export function validateEnv(): void {
  // This will throw if any required env vars are missing
  // The getEnv calls above already validate, but this provides a central validation point
  const required = [
    "DATABASE_URL",
    "GITHUB_CLIENT_ID",
    "GITHUB_CLIENT_SECRET",
    "BETTER_AUTH_SECRET",
    "PINECONE_DB_API_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}\n` +
      `Please check your .env file.`
    );
  }
}
