"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerController = registerController;
exports.loginController = loginController;
exports.meController = meController;
exports.enable2FAController = enable2FAController;
exports.verify2FAController = verify2FAController;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const env_1 = require("../config/env");
const speakeasy_1 = __importDefault(require("speakeasy"));
const qrcode_1 = __importDefault(require("qrcode"));
function signToken(id) {
    return jsonwebtoken_1.default.sign({ id }, env_1.env.jwtSecret, { expiresIn: env_1.env.jwtExpiresIn });
}
async function registerController(req, res) {
    const { email, password, role, name } = req.body;
    if (!email || !password || !role || !name) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    const existing = await User_1.UserModel.findOne({ email });
    if (existing)
        return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcryptjs_1.default.hash(password, 10);
    const user = await User_1.UserModel.create({ email, passwordHash, role, name, isVerified: role !== 'company' });
    const token = signToken(user.id);
    return res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
}
async function loginController(req, res) {
    const { email, password, otp } = req.body;
    if (!email || !password)
        return res.status(400).json({ error: 'Missing credentials' });
    const user = await User_1.UserModel.findOne({ email });
    if (!user)
        return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ error: 'Invalid credentials' });
    if (user.twoFactor.enabled) {
        if (!otp)
            return res.status(403).json({ error: 'OTP required' });
        const verified = speakeasy_1.default.totp.verify({
            secret: user.twoFactor.secret || '',
            encoding: 'base32',
            token: otp,
            window: 1,
        });
        if (!verified)
            return res.status(401).json({ error: 'Invalid OTP' });
    }
    const token = signToken(user.id);
    return res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
}
async function meController(req, res) {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
    if (!token)
        return res.status(401).json({ error: 'Missing token' });
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
        const user = await User_1.UserModel.findById(payload.id);
        if (!user)
            return res.status(401).json({ error: 'Invalid token' });
        return res.json({ user: { id: user.id, email: user.email, role: user.role, name: user.name } });
    }
    catch {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
async function enable2FAController(req, res) {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
    if (!token)
        return res.status(401).json({ error: 'Missing token' });
    const payload = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
    const user = await User_1.UserModel.findById(payload.id);
    if (!user)
        return res.status(401).json({ error: 'Invalid token' });
    const secret = speakeasy_1.default.generateSecret({ name: `CPMS (${user.email})` });
    user.twoFactor.enabled = false;
    user.twoFactor.secret = secret.base32;
    await user.save();
    const otpauthUrl = secret.otpauth_url || '';
    const qrDataUrl = await qrcode_1.default.toDataURL(otpauthUrl);
    return res.json({ otpauthUrl, qrDataUrl });
}
async function verify2FAController(req, res) {
    const { otp } = req.body;
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
    if (!token)
        return res.status(401).json({ error: 'Missing token' });
    const payload = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
    const user = await User_1.UserModel.findById(payload.id);
    if (!user)
        return res.status(401).json({ error: 'Invalid token' });
    if (!user.twoFactor.secret)
        return res.status(400).json({ error: '2FA not initialized' });
    const verified = speakeasy_1.default.totp.verify({
        secret: user.twoFactor.secret,
        encoding: 'base32',
        token: otp,
        window: 1,
    });
    if (!verified)
        return res.status(400).json({ error: 'Invalid OTP' });
    user.twoFactor.enabled = true;
    await user.save();
    return res.json({ success: true });
}
//# sourceMappingURL=auth.controller.js.map