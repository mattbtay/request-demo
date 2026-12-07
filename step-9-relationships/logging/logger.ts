import pino, { type Logger } from 'pino';

export type { Logger };

// One root logger. Each layer gets a child tagged with its name, handed in by index.ts.
// LOG_LEVEL=trace shows every layer; info (the default) shows controller lines only.
export function createLogger(): Logger {
  return pino({
    level: process.env.LOG_LEVEL ?? 'info',
    transport: process.env.NODE_ENV === 'production' ? undefined : { target: 'pino-pretty' },
  });
}
