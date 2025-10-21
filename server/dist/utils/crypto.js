"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptBuffer = encryptBuffer;
exports.decryptBuffer = decryptBuffer;
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const ALGO = 'aes-256-gcm';
function getKey() {
    const key = env_1.env.resumeEncryptionKey;
    if (key.length !== 32) {
        throw new Error('RESUME_ENCRYPTION_KEY must be exactly 32 characters for aes-256-gcm');
    }
    return Buffer.from(key);
}
function encryptBuffer(plain) {
    const iv = crypto_1.default.randomBytes(12);
    const cipher = crypto_1.default.createCipheriv(ALGO, getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return {
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        cipherText: encrypted.toString('hex'),
    };
}
function decryptBuffer(enc) {
    const iv = Buffer.from(enc.iv, 'hex');
    const authTag = Buffer.from(enc.authTag, 'hex');
    const cipherText = Buffer.from(enc.cipherText, 'hex');
    const decipher = crypto_1.default.createDecipheriv(ALGO, getKey(), iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(cipherText), decipher.final()]);
}
//# sourceMappingURL=crypto.js.map