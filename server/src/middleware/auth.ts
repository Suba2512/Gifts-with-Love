import type { NextFunction, Request, Response } from 'express';
import { isSupabaseConfigured } from '../config/env.js';
import { verifySupabaseToken } from '../services/supabase/supabaseService.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(503).json({
      error: 'Database persistence is not configured on the server. Use Guest Mode in the browser.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.', code: 'UNAUTHORIZED' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const user = await verifySupabaseToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session token.', code: 'INVALID_TOKEN' });
    return;
  }

  req.user = user;
  next();
}
