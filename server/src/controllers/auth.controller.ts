import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { env } from '../config/env';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

function signToken(id: string) {
  return jwt.sign(
    { id },
    env.jwtSecret as unknown as jwt.Secret,
    { expiresIn: env.jwtExpiresIn as unknown as any } as SignOptions
  );
}

export async function registerController(req: Request, res: Response) {
  const { email, password, role, name } = req.body as {
    email: string;
    password: string;
    role: 'student' | 'company' | 'admin' | 'coordinator';
    name: string;
  };

  if (!email || !password || !role || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const existing = await UserModel.findOne({ email });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await UserModel.create({ email, passwordHash, role, name, isVerified: role !== 'company' });
  const token = signToken(user.id);
  return res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
}

export async function loginController(req: Request, res: Response) {
  const { email, password, otp } = req.body as { email: string; password: string; otp?: string };
  if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });

  const user = await UserModel.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  if (user.twoFactor.enabled) {
    if (!otp) return res.status(403).json({ error: 'OTP required' });
    const verified = speakeasy.totp.verify({
      secret: user.twoFactor.secret || '',
      encoding: 'base32',
      token: otp,
      window: 1,
    });
    if (!verified) return res.status(401).json({ error: 'Invalid OTP' });
  }

  const token = signToken(user.id);
  return res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
}

export async function meController(req: Request, res: Response) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload = jwt.verify(token, env.jwtSecret as unknown as jwt.Secret) as { id: string };
    const user = await UserModel.findById(payload.id);
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    return res.json({ user: { id: user.id, email: user.email, role: user.role, name: user.name } });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export async function enable2FAController(req: Request, res: Response) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  const payload = jwt.verify(token, env.jwtSecret as unknown as jwt.Secret) as { id: string };
  const user = await UserModel.findById(payload.id);
  if (!user) return res.status(401).json({ error: 'Invalid token' });

  const secret = speakeasy.generateSecret({ name: `CPMS (${user.email})` });
  user.twoFactor.enabled = false;
  user.twoFactor.secret = secret.base32;
  await user.save();

  const otpauthUrl = secret.otpauth_url || '';
  const qrDataUrl = await QRCode.toDataURL(otpauthUrl);
  return res.json({ otpauthUrl, qrDataUrl });
}

export async function verify2FAController(req: Request, res: Response) {
  const { otp } = req.body as { otp: string };
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  const payload = jwt.verify(token, env.jwtSecret as unknown as jwt.Secret) as { id: string };
  const user = await UserModel.findById(payload.id);
  if (!user) return res.status(401).json({ error: 'Invalid token' });

  if (!user.twoFactor.secret) return res.status(400).json({ error: '2FA not initialized' });

  const verified = speakeasy.totp.verify({
    secret: user.twoFactor.secret,
    encoding: 'base32',
    token: otp,
    window: 1,
  });

  if (!verified) return res.status(400).json({ error: 'Invalid OTP' });

  user.twoFactor.enabled = true;
  await user.save();
  return res.json({ success: true });
}
