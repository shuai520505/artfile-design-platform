import express, { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken } from '../middleware/auth';
import { supabase, supabaseConfigured } from '../config/supabase';
import { AppError } from '../middleware/errorHandler';

const router = express.Router();

// All credit routes require authentication
router.use(authenticateToken);

/**
 * @route   GET /api/credits/balance
 * @desc    Get user's current credit balance
 * @access  Private
 */
router.get('/balance', asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) {
    throw new AppError('User not found', 401);
  }

  let balance = 0;
  if (supabaseConfigured) {
    const { data, error } = await supabase
      .from('user_credits')
      .select('balance')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 means no rows returned
      throw new AppError(`Failed to fetch credit balance: ${error.message}`, 500);
    }
    balance = data?.balance || 0;
  } else {
    // Mock: return a fixed balance for demo
    balance = 1000; // 1000 credits = 10元
  }

  res.json({
    success: true,
    data: { balance }
  });
}));

/**
 * @route   POST /api/credits/top-up
 * @desc    Top up credits (simulate payment via Alipay/WeChat)
 * @access  Private
 */
router.post('/top-up', asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) {
    throw new AppError('User not found', 401);
  }

  const { amount } = req.body; // amount in CNY (e.g., 10 for 10元)
  if (!amount || typeof amount !== 'number' || amount <= 0) {
    throw new AppError('Invalid top-up amount', 400);
  }

  // Convert CNY to credits: 1元 = 100积分
  const creditsToAdd = Math.round(amount * 100);

  let newBalance = 0;
  if (supabaseConfigured) {
    // First, get current balance or create if not exists
    let { data: creditRecord, error: fetchError } = await supabase
      .from('user_credits')
      .select('balance, id')
      .eq('user_id', userId)
      .single();

    let updateOrInsert;
    if (fetchError && fetchError.code === 'PGRST116') {
      // No record, insert new
      updateOrInsert = supabase
        .from('user_credits')
        .insert({
          user_id: userId,
          balance: creditsToAdd,
          updated_at: new Date().toISOString()
        })
        .select('balance')
        .single();
    } else if (fetchError) {
      throw new AppError(`Failed to fetch credit record: ${fetchError.message}`, 500);
    } else {
      // Update existing
      newBalance = creditRecord.balance + creditsToAdd;
      updateOrInsert = supabase
        .from('user_credits')
        .update({
          balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', creditRecord.id)
        .select('balance')
        .single();
    }

    const { data, error } = await updateOrInsert;
    if (error) {
      throw new AppError(`Failed to update credit balance: ${error.message}`, 500);
    }
    newBalance = data.balance;

    // Record transaction
    await supabase
      .from('credit_transactions')
      .insert({
        user_id: userId,
        amount: creditsToAdd,
        type: 'top_up',
        description: `充值${amount}元`,
        created_at: new Date().toISOString()
      });
  } else {
    // Mock: just update a mock balance (in reality, we'd need to persist)
    // For demo, we'll just return success without persisting
    newBalance = 1000 + creditsToAdd; // assuming initial 1000
  }

  res.json({
    success: true,
    message: `成功充值${amount}元，获得${creditsToAdd}积分`,
    data: { balance: newBalance }
  });
}));

/**
 * @route   POST /api/credits/deduct
 * @desc    Deduct credits for an action (e.g., image generation)
 * @access  Private
 */
router.post('/deduct', asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) {
    throw new AppError('User not found', 401);
  }

  const { amount, description, relatedId } = req.body; // amount in credits (positive number to deduct)
  if (!amount || typeof amount !== 'number' || amount <= 0) {
    throw new AppError('Invalid deduction amount', 400);
  }

  let newBalance = 0;
  if (supabaseConfigured) {
    // Get current balance
    const { data: creditRecord, error: fetchError } = await supabase
      .from('user_credits')
      .select('balance, id')
      .eq('user_id', userId)
      .single();

    if (fetchError && fetchError.code === 'PGRST116') {
      throw new AppError('Credit record not found', 404);
    }
    if (fetchError) {
      throw new AppError(`Failed to fetch credit record: ${fetchError.message}`, 500);
    }

    const currentBalance = creditRecord.balance;
    if (currentBalance < amount) {
      throw new AppError('Insufficient credit balance', 402); // 402 Payment Required
    }

    newBalance = currentBalance - amount;

    // Update balance
    const { data, error: updateError } = await supabase
      .from('user_credits')
      .update({
        balance: newBalance,
        updated_at: new Date().toISOString()
      })
      .eq('id', creditRecord.id)
      .select('balance')
      .single();

    if (updateError) {
      throw new AppError(`Failed to deduct credits: ${updateError.message}`, 500);
    }

    // Record transaction
    await supabase
      .from('credit_transactions')
      .insert({
        user_id: userId,
        amount: -amount, // negative for deduction
        type: 'purchase',
        description: description || '积分消耗',
        related_id: relatedId || null,
        created_at: new Date().toISOString()
      });
  } else {
    // Mock: just deduct (not persisting)
    newBalance = 1000 - amount; // assuming initial 1000
  }

  res.json({
    success: true,
    message: `成功扣除${amount}积分`,
    data: { balance: newBalance }
  });
}));

export { router as creditRoutes };