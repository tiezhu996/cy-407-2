type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  tag: string;
  message: string;
  data?: unknown;
  timestamp: string;
}

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

let currentLevel: LogLevel = (import.meta.env.DEV ? 'debug' : 'warn') as LogLevel;

function createEntry(level: LogLevel, tag: string, message: string, data?: unknown): LogEntry {
  return {
    level,
    tag,
    message,
    data,
    timestamp: new Date().toISOString()
  };
}

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[currentLevel];
}

function formatPrefix(entry: LogEntry): string {
  return `[${entry.tag}] ${entry.message}`;
}

function log(level: LogLevel, tag: string, message: string, data?: unknown): void {
  if (!shouldLog(level)) return;

  const entry = createEntry(level, tag, message, data);
  const prefix = formatPrefix(entry);

  switch (level) {
    case 'debug':
      console.debug(prefix, data ?? '');
      break;
    case 'info':
      console.info(prefix, data ?? '');
      break;
    case 'warn':
      console.warn(prefix, data ?? '');
      break;
    case 'error':
      console.error(prefix, data ?? '');
      break;
  }
}

export const logger = {
  setLevel(level: LogLevel): void {
    currentLevel = level;
  },

  debug(tag: string, message: string, data?: unknown): void {
    log('debug', tag, message, data);
  },

  info(tag: string, message: string, data?: unknown): void {
    log('info', tag, message, data);
  },

  warn(tag: string, message: string, data?: unknown): void {
    log('warn', tag, message, data);
  },

  error(tag: string, message: string, data?: unknown): void {
    log('error', tag, message, data);
  }
} as const;

export const LogTags = {
  BACKUP: 'Backup',
  STORAGE: 'Storage',
  MODEL: 'Model',
  EXHIBITION: 'Exhibition',
  ARTIFACT: 'Artifact',
  TOUR: 'Tour',
  ANNOTATION: 'Annotation'
} as const;
