import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { supabase, supabaseConfigured } from '../config/supabase';
import { generateTokens, verifyRefreshToken } from '../middleware/auth';
import { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  ApiResponse,
  User 
} from '../types';
import { 
  validationError, 
  unauthorizedError, 
  conflictError,
  asyncHandler 
} from '../middleware/errorHandler';
import config from '../config';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, username, password, phone, role = 'user' }: RegisterRequest = req.body;

  // Validation
  if (!email || !username || !password) {
    throw validationError('Email, username, and password are required');
  }

  if (password.length < 6) {
    throw validationError('Password must be at least 6 characters long');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw validationError('Invalid email format');
  }

  if (username.length < 3 || username.length > 50) {
    throw validationError('Username must be between 3 and 50 characters');
  }

  let newUser: any;
  const userId = uuidv4();

  if (supabaseConfigured) {
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .single();

    if (existingUser) {
      throw conflictError('User with this email or username already exists');
    }

    const hashedPassword = await bcrypt.hash(password, config.security.bcryptRounds);
    const { data, error: userError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        username,
        password_hash: hashedPassword,
        phone,
        role,
        is_verified: false,
        is_designer_certified: false,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .select()
      .single();

    if (userError || !data) {
      throw new Error('Failed to create user');
    }
    newUser = data;
  } else {
    // Dev fallback (no persistence)
    newUser = {
      id: userId,
      email,
      username,
      role,
      is_verified: false,
      is_designer_certified: false,
      created_at: new Date(),
      updated_at: new Date(),
      is_active: true,
    };
  }

  // Create designer profile if user is a designer
  if (role === 'designer' && supabaseConfigured) {
    const { error: profileError } = await supabase
      .from('designer_profiles')
      .insert({
        user_id: userId,
        display_name: username,
        specialties: [],
        portfolio_count: 0,
        completed_orders: 0,
        average_rating: 0,
        total_reviews: 0,
        response_rate: 0,
        availability_status: 'available',
        is_featured: false,
        created_at: new Date(),
        updated_at: new Date(),
      });

    if (profileError) {
      console.error('Failed to create designer profile:', profileError);
    }
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(userId, email, role);

  // Remove password hash from response
  const { password_hash, ...userWithoutPassword } = newUser;

  const response: ApiResponse<AuthResponse> = {
    success: true,
    data: {
      user: userWithoutPassword as User,
      token: accessToken,
      refresh_token: refreshToken,
    },
    message: 'User registered successfully',
  };

  res.status(201).json(response);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password }: LoginRequest = req.body;

  // Validation
  if (!email || !password) {
    throw validationError('Email and password are required');
  }

  let user: any;
  if (supabaseConfigured) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    if (error || !data) {
      throw unauthorizedError('Invalid email or password');
    }
    if (!data.is_active) {
      throw unauthorizedError('Account is deactivated');
    }
    const isPasswordValid = await bcrypt.compare(password, data.password_hash);
    if (!isPasswordValid) {
      throw unauthorizedError('Invalid email or password');
    }
    await supabase
      .from('users')
      .update({ last_login_at: new Date() })
      .eq('id', data.id);
    user = data;
  } else {
    // Dev fallback: accept any password
    user = {
      id: uuidv4(),
      email,
      username: email.split('@')[0],
      role: 'user',
      is_active: true,
    };
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user.id, user.email, user.role);

  // Remove password hash from response
  const { password_hash, ...userWithoutPassword } = user;

  const response: ApiResponse<AuthResponse> = {
    success: true,
    data: {
      user: userWithoutPassword as User,
      token: accessToken,
      refresh_token: refreshToken,
    },
    message: 'Login successful',
  };

  res.json(response);
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refresh_token } = req.body;

  if (!refresh_token) {
    throw validationError('Refresh token is required');
  }

  // Verify refresh token
  const decoded = verifyRefreshToken(refresh_token);

  // Check if user still exists and is active
  const { data: user, error } = await supabase
    .from('users')
    .select('id, email, username, role, is_active')
    .eq('id', decoded.userId)
    .single();

  if (error || !user || !user.is_active) {
    throw unauthorizedError('Invalid refresh token');
  }

  // Generate new tokens
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(
    user.id,
    user.email,
    user.role
  );

  const response: ApiResponse<AuthResponse> = {
    success: true,
    data: {
      user: user as User,
      token: accessToken,
      refresh_token: newRefreshToken,
    },
    message: 'Token refreshed successfully',
  };

  res.json(response);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  // In a more complex system, you might want to blacklist the token
  // For now, we'll just return a success message
  
  const response: ApiResponse = {
    success: true,
    message: 'Logout successful',
  };

  res.json(response);
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw unauthorizedError('User not authenticated');
  }

  let userWithoutPassword: any = (req as any).user;
  let designerProfile: any = null;
  if (supabaseConfigured) {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (userError || !user) {
      throw new Error('User not found');
    }
    if (user.role === 'designer') {
      const { data: profile } = await supabase
        .from('designer_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      designerProfile = profile;
    }
    const { password_hash, ...u } = user as any;
    userWithoutPassword = u;
  }

  const response: ApiResponse = {
    success: true,
    data: {
      user: userWithoutPassword as User,
      designer_profile: designerProfile,
    },
    message: 'Profile retrieved successfully',
  };

  res.json(response);
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { bio, location, phone, real_name } = req.body;

  if (!userId) {
    throw unauthorizedError('User not authenticated');
  }

  if (!supabaseConfigured) {
    res.json({ success: true, data: { ...(req as any).user, bio, location, phone, real_name } });
    return;
  }

  const { data: updatedUser, error } = await supabase
    .from('users')
    .update({ bio, location, phone, real_name, updated_at: new Date() })
    .eq('id', userId)
    .select()
    .single();

  if (error || !updatedUser) {
    throw new Error('Failed to update profile');
  }

  const { password_hash, ...userWithoutPassword } = updatedUser as any;

  const response: ApiResponse = {
    success: true,
    data: userWithoutPassword as User,
    message: 'Profile updated successfully',
  };

  res.json(response);
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { currentPassword, newPassword } = req.body;

  if (!userId) {
    throw unauthorizedError('User not authenticated');
  }

  if (!currentPassword || !newPassword) {
    throw validationError('Current password and new password are required');
  }

  if (newPassword.length < 6) {
    throw validationError('New password must be at least 6 characters long');
  }

  if (!supabaseConfigured) {
    res.json({ success: true, message: 'Password changed (dev mode)' });
    return;
  }

  const { data: user, error: userError } = await supabase
    .from('users')
    .select('password_hash')
    .eq('id', userId)
    .single();

  if (userError || !user) {
    throw new Error('User not found');
  }

  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isCurrentPasswordValid) {
    throw unauthorizedError('Current password is incorrect');
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, config.security.bcryptRounds);
  const { error: updateError } = await supabase
    .from('users')
    .update({ password_hash: hashedNewPassword, updated_at: new Date() })
    .eq('id', userId);
  if (updateError) {
    throw new Error('Failed to update password');
  }

  const response: ApiResponse = {
    success: true,
    message: 'Password changed successfully',
  };

  res.json(response);
});
