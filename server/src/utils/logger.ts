import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const devFormat = combine(
  colorize(),
  timestamp(),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, stack, ...meta }) => {
    const metaJson = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    const stackInfo = stack ? `\n${stack}` : '';
    return `[${ts}] ${level}: ${message}${metaJson}${stackInfo}`;
  })
);

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format:
    process.env.NODE_ENV === 'production'
      ? combine(timestamp(), errors({ stack: true }), winston.format.json())
      : devFormat,
  transports: [new winston.transports.Console()],
});
