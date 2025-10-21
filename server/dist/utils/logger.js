"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const { combine, timestamp, printf, colorize, errors } = winston_1.default.format;
const devFormat = combine(colorize(), timestamp(), errors({ stack: true }), printf(({ level, message, timestamp: ts, stack, ...meta }) => {
    const metaJson = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    const stackInfo = stack ? `\n${stack}` : '';
    return `[${ts}] ${level}: ${message}${metaJson}${stackInfo}`;
}));
exports.logger = winston_1.default.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: process.env.NODE_ENV === 'production'
        ? combine(timestamp(), errors({ stack: true }), winston_1.default.format.json())
        : devFormat,
    transports: [new winston_1.default.transports.Console()],
});
//# sourceMappingURL=logger.js.map