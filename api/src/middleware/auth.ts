import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { supabase, supabaseConfigured } from '../config/supabase';
import config from '../config';
import { unauthorizedError, forbiddenError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    role: 'user' | 'designer' | 'admin';
  };
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw unauthorizedError('Access token required');
    }

    // Verify JWT token
    const decoded = jwt.verify(token, config.jwt.secret) as any;
    
    if (supabaseConfigured) {
      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, username, role, is_active')
        .eq('id', decoded.userId)
        .single();

      if (error || !user) {
        throw unauthorizedError('Invalid or expired token');
      }

      if (!user.is_active) {
        throw unauthorizedError('Account is deactivated');
      }

      req.user = {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      };
    } else {
      // Dev fallback without database
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        username: decoded.email.split('@')[0],
        role: decoded.role || 'user',
      } as any;
    }

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(unauthorizedError('Invalid token'));
    }
    if (error instanceof jwt.TokenExpiredError) {
      return next(unauthorizedError('Token expired'));
    }
    next(error);
  }
};

export const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(unauthorizedError('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(forbiddenError('Insufficient permissions'));
    }

    next();
  };
};

export const requireAdmin = requireRole(['admin']);
export const requireDesigner = requireRole(['designer', 'admin']);
export const requireUser = requireRole(['user', 'designer', 'admin']);

export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, config.jwt.secret) as any;

    if (supabaseConfigured) {
      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, username, role, is_active')
        .eq('id', decoded.userId)
        .single();

      if (!error && user && user.is_active) {
        req.user = {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
        };
      }
    } else {
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        username: decoded.email?.split('@')[0] || 'user',
        role: decoded.role || 'user',
      } as any;
    }

    next();
  } catch (error) {
    // Ignore auth errors for optional auth
    next();
  }
};

export const generateTokens = (userId: string, email: string, role: string) => {
  const accessOpts: SignOptions = { expiresIn: config.jwt.expiresIn as any };
  const refreshOpts: SignOptions = { expiresIn: config.jwt.refreshExpiresIn as any };

  const accessToken = jwt.sign({ userId, email, role }, config.jwt.secret as any, accessOpts);
  const refreshToken = jwt.sign({ userId, email, role }, config.jwt.refreshSecret as any, refreshOpts);

  return { accessToken, refreshToken };
};

export const verifyRefreshToken = (token: string) => {
  try {
    const decoded = jwt.verify(token, config.jwt.refreshSecret) as any;
    return {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };
  } catch (error) {
    throw unauthorizedError('Invalid refresh token');
  }
};
