
import { supabase } from '../lib/supabaseClient';

export const fetchWalletData = async (lawyerId) => {
  if (!lawyerId) {
    throw new Error('Lawyer ID is required.');
  }

  const [
    walletResult,
    lawyerResult,
    transactionsResult,
    paymentResult,
  ] = await Promise.all([
    supabase
      .from('lawyer_wallets')
      .select('balance_points')
      .eq('lawyer_id', lawyerId)
      .maybeSingle(),

    supabase
      .from('lawyers')
      .select('is_gold_member, gold_activated_at')
      .eq('id', lawyerId)
      .single(),

    supabase
      .from('wallet_transactions')
      .select('id, transaction_type, points, source, description, created_at, balance_after')
      .eq('lawyer_id', lawyerId)
      .order('created_at', { ascending: false })
      .limit(20),

    supabase
      .from('payment_requests')
      .select('id, purchase_type, amount_pkr, provider, status, created_at')
      .eq('lawyer_id', lawyerId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (walletResult.error) throw walletResult.error;
  if (lawyerResult.error) throw lawyerResult.error;
  if (transactionsResult.error) throw transactionsResult.error;
  if (paymentResult.error) throw paymentResult.error;

  if (!walletResult.data) {
    throw new Error('Wallet not found.');
  }

  return {
    balance: walletResult.data.balance_points,
    isGoldMember: lawyerResult.data.is_gold_member,
    goldActivatedAt: lawyerResult.data.gold_activated_at,
    transactions: transactionsResult.data || [],
    pendingPayment: paymentResult.data || null,
  };
};
