type Level = 'debug' | 'info' | 'warn' | 'error';

const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const CURRENT: Level = (process.env.LOG_LEVEL as Level) in ORDER ? (process.env.LOG_LEVEL as Level) : 'info';

function write(level: Level, message: string, meta?: unknown): void {
  if (ORDER[level] < ORDER[CURRENT]) return;
  const line = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
  const output = meta === undefined ? line : `${line} ${JSON.stringify(meta)}`;
  if (level === 'error') console.error(output);
  else if (level === 'warn') console.warn(output);
  else console.log(output);
}

/** Minimal structured logger. Set LOG_LEVEL=debug to see every API call in the console. */
export const logger = {
  debug: (message: string, meta?: unknown) => write('debug', message, meta),
  info: (message: string, meta?: unknown) => write('info', message, meta),
  warn: (message: string, meta?: unknown) => write('warn', message, meta),
  error: (message: string, meta?: unknown) => write('error', message, meta),
};
