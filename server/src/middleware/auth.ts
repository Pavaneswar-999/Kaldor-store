import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';

export interface AuthPayload {
  userId: string;
  role: 'customer' | 'admin';
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
  cartSessionId?: string;
}

const COOKIE_NAME = 'kaldor_token';
const SESSION_COOKIE = 'kaldor_sid';

export function signAuthToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

export function ensureCartSession(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const headerSid = req.header('x-kaldor-session');
  const cookieSid = req.cookies?.[SESSION_COOKIE] as string | undefined;
  let sid = cookieSid || headerSid;

  if (!sid || !/^[a-f0-9-]{16,64}$/i.test(sid)) {
    sid = crypto.randomUUID();
    res.cookie(SESSION_COOKIE, sid, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
  req.cartSessionId = sid;
  next();
}

function extractToken(req: Request): string | null {
  const authHeader = req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.[COOKIE_NAME] as string | undefined;
  return cookieToken ?? null;
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const token = extractToken(req);
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    req.user = decoded;
  } catch {
    // Ignore invalid/expired token on optional auth routes
  }
  next();
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const token = extractToken(req);
  if (!token) {
    next(new AppError(401, 'Authentication required'));
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    next(new AppError(401, 'Session expired or invalid token'));
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError(401, 'Authentication required'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new AppError(403, 'Admin studio privileges required'));
    return;
  }
  next();
}
