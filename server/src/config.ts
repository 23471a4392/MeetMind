export interface ServerConfig {
  port: number;
  host: string;
  corsOrigin: string;
  jwtSecret: string;
  dataFilePath: string;
  rateLimitMaxPerMinute: number;
}

export function loadServerConfig(): ServerConfig {
  return {
    port: Number(process.env.MEETMIND_API_PORT || 4000),
    host: process.env.MEETMIND_API_HOST || '127.0.0.1',
    corsOrigin: process.env.MEETMIND_CORS_ORIGIN || 'http://127.0.0.1:5173',
    jwtSecret: process.env.MEETMIND_JWT_SECRET || 'dev-local-ephemeral-secret-change-in-prod',
    dataFilePath: process.env.MEETMIND_DATA_FILE || './meetmind-api-data.json',
    rateLimitMaxPerMinute: Number(process.env.MEETMIND_RATE_LIMIT || 120),
  };
}
