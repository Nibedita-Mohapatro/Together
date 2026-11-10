export interface AppConfig {
  port: number;
  nodeEnv: string;
  apiPrefix: string;
  corsOrigin: string | string[];
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
}

export default (): { app: AppConfig } => {
  const rawCors = process.env.CORS_ORIGIN || 'http://localhost:3000';
  const corsOrigin = rawCors.includes(',') ? rawCors.split(',').map((o) => o.trim()) : rawCors;

  return {
    app: {
      port: parseInt(process.env.PORT || '4000', 10),
      nodeEnv: process.env.NODE_ENV || 'development',
      apiPrefix: process.env.API_PREFIX || '/api/v1',
      corsOrigin,
      databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/together_db?schema=public',
      jwtSecret: process.env.JWT_SECRET || 'together_dev_jwt_secret',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
  };
};
