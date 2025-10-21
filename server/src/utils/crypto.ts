import crypto from 'crypto';
import { env } from '../config/env';

const ALGO = 'aes-256-gcm';

function getKey(): Buffer {
  const key = env.resumeEncryptionKey;
  if (key.length !== 32) {
    throw new Error('RESUME_ENCRYPTION_KEY must be exactly 32 characters for aes-256-gcm');
  }
  return Buffer.from(key);
}

export function encryptBuffer(plain: Buffer): { iv: string; authTag: string; cipherText: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
    cipherText: encrypted.toString('hex'),
  };
}

export function decryptBuffer(enc: { iv: string; authTag: string; cipherText: string }): Buffer {
  const iv = Buffer.from(enc.iv, 'hex');
  const authTag = Buffer.from(enc.authTag, 'hex');
  const cipherText = Buffer.from(enc.cipherText, 'hex');
  const decipher = crypto.createDecipheriv(ALGO, getKey(), iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(cipherText), decipher.final()]);
}
