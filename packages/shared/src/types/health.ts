export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'down';
  service: string;
  version: string;
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  memoryUsage: {
    rssMb: number;
    heapTotalMb: number;
    heapUsedMb: number;
  };
}

export interface DatabaseHealthResponse {
  status: 'connected' | 'disconnected' | 'error';
  database: string;
  latencyMs: number;
  timestamp: string;
  details?: {
    connected: boolean;
    provider: string;
    error?: string;
  };
}
