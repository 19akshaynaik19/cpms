"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const socket_io_1 = require("socket.io");
const db_1 = require("./config/db");
const env_1 = require("./config/env");
const logger_1 = require("./utils/logger");
// Routes (to be implemented progressively)
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const student_routes_1 = __importDefault(require("./routes/student.routes"));
const company_routes_1 = __importDefault(require("./routes/company.routes"));
const job_routes_1 = __importDefault(require("./routes/job.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const app = (0, express_1.default)();
// Ensure uploads directory exists
const uploadsDir = path_1.default.join(process.cwd(), 'server', 'uploads', 'resumes');
fs_1.default.mkdirSync(uploadsDir, { recursive: true });
app.set('trust proxy', true);
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: env_1.env.clientOrigin,
    credentials: true,
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '5mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, cookie_parser_1.default)());
app.use((0, morgan_1.default)('dev'));
const limiter = (0, express_rate_limit_1.default)({ windowMs: 60 * 1000, max: 120 });
app.use(limiter);
app.get('/api/health', (_req, res) => {
    res.json({ ok: true, uptime: process.uptime() });
});
app.use('/api/auth', auth_routes_1.default);
app.use('/api/students', student_routes_1.default);
app.use('/api/companies', company_routes_1.default);
app.use('/api/jobs', job_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
// Not Found handler
app.use((_req, _res, next) => {
    const err = new Error('Not Found');
    err.status = 404;
    next(err);
});
// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    if (status >= 500)
        logger_1.logger.error(message, { err });
    res.status(status).json({ error: message });
});
async function start() {
    try {
        await (0, db_1.connectToDatabase)();
        logger_1.logger.info('Connected to MongoDB');
    }
    catch (e) {
        logger_1.logger.error('Failed to connect to MongoDB', { error: e });
        process.exit(1);
    }
    const server = http_1.default.createServer(app);
    const io = new socket_io_1.Server(server, {
        cors: {
            origin: env_1.env.clientOrigin,
            credentials: true,
        },
    });
    io.on('connection', (socket) => {
        logger_1.logger.info(`Socket connected ${socket.id}`);
        socket.on('disconnect', () => logger_1.logger.info(`Socket disconnected ${socket.id}`));
    });
    const port = env_1.env.port;
    server.listen(port, () => {
        logger_1.logger.info(`Server listening on port ${port}`);
    });
}
start();
exports.default = app;
//# sourceMappingURL=index.js.map