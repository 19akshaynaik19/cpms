import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserModel, UserDocument } from '../models/User';

export interface AuthRequest extends Request {
  user?: UserDocument;
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
    if (!token) return res.status(401).json({ error: 'Missing token' });

    const payload = jwt.verify(token, env.jwtSecret as unknown as jwt.Secret) as { id: string };
    const user = await UserModel.findById(payload.id);
    if (!user) return res.status(401).json({ error: 'Invalid token' });

    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
