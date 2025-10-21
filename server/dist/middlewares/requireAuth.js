"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const User_1 = require("../models/User");
async function requireAuth(req, res, next) {
    try {
        const auth = req.headers.authorization || '';
        const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
        if (!token)
            return res.status(401).json({ error: 'Missing token' });
        const payload = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
        const user = await User_1.UserModel.findById(payload.id);
        if (!user)
            return res.status(401).json({ error: 'Invalid token' });
        req.user = user;
        next();
    }
    catch (e) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
}
//# sourceMappingURL=requireAuth.js.map