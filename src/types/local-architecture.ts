import { z } from 'zod';

// Local stack status schema
export const LocalStackStatusSchema = z.object({
  ollama: z.object({
    status: z.enum(['running', 'stopped', 'error', 'not-installed']),
    models: z.array(z.string()),
    version: z.string().optional(),
    endpoint: z.string(),
    lastCheck: z.string()
  }),
  database: z.object({
    status: z.enum(['connected', 'disconnected', 'error']),
    type: z.enum(['sqlite', 'nocodb', 'postgres']),
    path: z.string(),
    size: z.number(),
    lastBackup: z.string().optional()
  }),
  mailhog: z.object({
    status: z.enum(['running', 'stopped', 'error', 'not-installed']),
    endpoint: z.string(),
    port: z.number(),
    messages: z.number(),
    lastCheck: z.string()
  }),
  fileStorage: z.object({
    status: z.enum(['available', 'unavailable', 'error']),
    path: z.string(),
    size: z.number(),
    assets: z.number(),
    lastCleanup: z.string().optional()
  }),
  overallStatus: z.enum(['healthy', 'degraded', 'unhealthy', 'offline')
});

// Dependency check schema
export const DependencyCheckSchema = z.object({
  name: z.string(),
  type: z.enum(['binary', 'service', 'library', 'database']),
  status: z.enum(['installed', 'missing', 'outdated', 'error']),
  version: z.string().optional(),
  requiredVersion: z.string().optional(),
  path: z.string().optional(),
  error: z.string().optional(),
  fixInstructions: z.string().optional()
});

// Cloud adapter configuration schema
export const CloudAdapterConfigSchema = z.object({
  claude: z.object({
    enabled: z.boolean(),
    apiKey: z.string().optional(),
    endpoint: z.string(),
    model: z.string(),
    maxTokens: z.number(),
    temperature: z.number(),
    usageTracking: z.boolean()
  }),
  googleSheets: z.object({
    enabled: z.boolean(),
    credentials: z.string().optional(),
    spreadsheetId: z.string().optional(),
    canvaIntegration: z.boolean()
  }),
  smtp: z.object({
    enabled: z.boolean(),
    provider: z.enum(['sendgrid', 'mailgun', 'ses', 'custom']),
    host: z.string().optional(),
    port: z.number().optional(),
    username: z.string().optional(),
    password: z.string().optional(),
    secure: z.boolean()
  }),
  storage: z.object({
    enabled: z.boolean(),
    provider: z.enum(['s3', 'gcs', 'azure', 'custom']),
    bucket: z.string().optional(),
    region: z.string().optional(),
    credentials: z.string().optional()
  })
});

// Sync result schema
export const SyncResultSchema = z.object({
  success: z.boolean(),
  timestamp: z.string(),
  operations: z.array(z.object({
    type: z.enum(['upload', 'download', 'delete', 'update']),
    resource: z.string(),
    status: z.enum(['success', 'failed', 'skipped']),
    details: z.string().optional()
  })),
  summary: z.object({
    totalOperations: z.number(),
    successfulOperations: z.number(),
    failedOperations: z.number(),
    skippedOperations: z.number(),
    dataTransferred: z.number()
  }),
  errors: z.array(z.string()),
  warnings: z.array(z.string())
});

// Export result schema
export const ExportResultSchema = z.object({
  success: z.boolean(),
  format: z.string(),
  filename: z.string(),
  path: z.string(),
  size: z.number(),
  timestamp: z.string(),
  records: z.number(),
  metadata: z.record(z.string(), z.any>())
});

// Local model management schema
export const LocalModelSchema = z.object({
  name: z.string(),
  version: z.string(),
  size: z.number(),
  status: z.enum(['downloading', 'ready', 'error', 'updating']),
  lastUsed: z.string().optional(),
  usageCount: z.number(),
  performance: z.object({
    averageResponseTime: z.number(),
    successRate: z.number(),
    errorRate: z.number()
  }),
  tags: z.array(z.string>())
});

// Backup configuration schema
export const BackupConfigSchema = z.object({
  enabled: z.boolean(),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'manual']),
  retention: z.number(), // days
  compression: z.boolean(),
  encryption: z.boolean(),
  includeAssets: z.boolean(),
  includeDatabase: z.boolean(),
  includeConfig: z.boolean(),
  cloudBackup: z.boolean(),
  lastBackup: z.string().optional(),
  nextBackup: z.string().optional()
});

// Type exports
export type LocalStackStatus = z.infer<typeof LocalStackStatusSchema>;
export type DependencyCheck = z.infer<typeof DependencyCheckSchema>;
export type CloudAdapterConfig = z.infer<typeof CloudAdapterConfigSchema>;
export type SyncResult = z.infer<typeof SyncResultSchema>;
export type ExportResult = z.infer<typeof ExportResultSchema>;
export type LocalModel = z.infer<typeof LocalModelSchema>;
export type BackupConfig = z.infer<typeof BackupConfigSchema>;

// Local stack configuration
export const LOCAL_STACK_CONFIG = {
  ollama: {
    endpoint: 'http://localhost:11434',
    defaultModel: 'llama2:13b',
    timeout: 30000,
    maxRetries: 3
  },
  database: {
    sqlite: {
      path: './data/local.db',
      journalMode: 'WAL',
      synchronous: 'NORMAL',
      cacheSize: -64000
    },
    nocodb: {
      endpoint: 'http://localhost:8080',
      apiKey: process.env.NOCODB_API_KEY,
      projectId: process.env.NOCODB_PROJECT_ID
    }
  },
  mailhog: {
    endpoint: 'http://localhost:8025',
    smtpPort: 1025,
    apiPort: 8025
  },
  fileStorage: {
    basePath: './storage',
    assetsPath: './storage/assets',
    tempPath: './storage/temp',
    maxFileSize: 100 * 1024 * 1024, // 100MB
    allowedFormats: ['.pdf', '.docx', '.html', '.md', '.json']
  }
} as const;

// Cloud adapter endpoints
export const CLOUD_ENDPOINTS = {
  claude: {
    baseUrl: 'https://api.anthropic.com',
    models: {
      'claude-3-sonnet': 'claude-3-sonnet-20240229',
      'claude-3-haiku': 'claude-3-haiku-20240307',
      'claude-3-opus': 'claude-3-opus-20240229'
    }
  },
  googleSheets: {
    baseUrl: 'https://sheets.googleapis.com',
    canvaApi: 'https://api.canva.com'
  },
  smtp: {
    sendgrid: {
      host: 'smtp.sendgrid.net',
      port: 587,
      secure: false
    },
    mailgun: {
      host: 'smtp.mailgun.org',
      port: 587,
      secure: false
    },
    ses: {
      host: 'email-smtp.us-east-1.amazonaws.com',
      port: 587,
      secure: false
    }
  },
  storage: {
    s3: {
      endpoint: 'https://s3.amazonaws.com',
      region: 'us-east-1'
    },
    gcs: {
      endpoint: 'https://storage.googleapis.com'
    },
    azure: {
      endpoint: 'https://{account}.blob.core.windows.net'
    }
  }
} as const;

// Docker compose configuration
export const DOCKER_COMPOSE_CONFIG = {
  version: '3.8',
  services: {
    ollama: {
      image: 'ollama/ollama:latest',
      container_name: 'ai-book-generator-ollama',
      ports: ['11434:11434'],
      volumes: ['ollama_data:/root/.ollama'],
      environment: {
        OLLAMA_HOST: '0.0.0.0'
      },
      restart: 'unless-stopped'
    },
    nocodb: {
      image: 'nocodb/nocodb:latest',
      container_name: 'ai-book-generator-nocodb',
      ports: ['8080:8080'],
      environment: {
        NC_DISABLE_CACHE: 'true',
        NC_DATABASE_URL: 'sqlite:///data.db'
      },
      volumes: ['./data:/usr/app/data/'],
      restart: 'unless-stopped'
    },
    mailhog: {
      image: 'mailhog/mailhog:latest',
      container_name: 'ai-book-generator-mailhog',
      ports: ['1025:1025', '8025:8025'],
      restart: 'unless-stopped'
    },
    redis: {
      image: 'redis:7-alpine',
      container_name: 'ai-book-generator-redis',
      ports: ['6379:6379'],
      volumes: ['redis_data:/data'],
      restart: 'unless-stopped'
    }
  },
  volumes: {
    ollama_data: {},
    redis_data: {}
  },
  networks: {
    default: {
      name: 'ai-book-generator-network'
    }
  }
} as const;

// Environment variables for cloud adapters
export const ENV_VARS = {
  // Local stack
  OLLAMA_ENDPOINT: 'OLLAMA_ENDPOINT',
  LOCAL_DB_PATH: 'LOCAL_DB_PATH',
  NOCODB_ENDPOINT: 'NOCODB_ENDPOINT',
  NOCODB_API_KEY: 'NOCODB_API_KEY',
  
  // Cloud adapters
  CLAUDE_API_KEY: 'ANTHROPIC_API_KEY',
  GOOGLE_CREDENTIALS: 'GOOGLE_APPLICATION_CREDENTIALS',
  SENDGRID_API_KEY: 'SENDGRID_API_KEY',
  AWS_ACCESS_KEY_ID: 'AWS_ACCESS_KEY_ID',
  AWS_SECRET_ACCESS_KEY: 'AWS_SECRET_ACCESS_KEY',
  
  // Feature flags
  ENABLE_CLOUD_ADAPTERS: 'ENABLE_CLOUD_ADAPTERS',
  DRY_RUN: 'DRY_RUN',
  LOCAL_ONLY: 'LOCAL_ONLY'
} as const;
