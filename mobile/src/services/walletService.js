
import { supabase } from '../lib/supabaseClient';


export const fetchWalletData = async (lawyerId) => {
  if (!lawyerId) throw new Error('Lawyer ID is required.');

  const [
    walletResult,
    lawyerResult,
    transactionsResult,
    paymentResult,
    membershipHistoryResult,
  ] = await Promise.all([
    supabase
      .from('lawyer_wallets')
      .select('balance_points')
      .eq('lawyer_id', lawyerId)
      .maybeSingle(),

    supabase
      .from('lawyers')
      .select('is_gold_member, gold_activated_at, membership_tier')
      .eq('id', lawyerId)
      .maybeSingle(),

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

    supabase
      .from('payment_requests')
      .select('id, purchase_type, amount_pkr, provider, status, created_at')
      .eq('lawyer_id', lawyerId)
      .eq('status', 'paid')
      .in('purchase_type', ['basic', 'silver', 'gold'])
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  if (walletResult.error) throw walletResult.error;
  if (lawyerResult.error) throw lawyerResult.error;
  if (!lawyerResult.data) throw new Error('Lawyer profile not found.');
  if (transactionsResult.error) throw transactionsResult.error;
  if (paymentResult.error) throw paymentResult.error;
  if (membershipHistoryResult.error) throw membershipHistoryResult.error;

  const membershipTransactions = (
    membershipHistoryResult.data || []
  ).map((payment) => ({
    id: `membership-${payment.id}`,
    transaction_type: 'membership',
    points: 0,
    amount_pkr: payment.amount_pkr,
    source: 'membership_purchase',
    description: `${payment.purchase_type.toUpperCase()} Membership Plan`,
    created_at: payment.created_at,
    balance_after: null,
    provider: payment.provider,
  }));

  const transactions = [
    ...(transactionsResult.data || []),
    ...membershipTransactions,
  ]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 20);

  const balance = Number(walletResult.data?.balance_points || 0);

  return {
    balance,
    totalPoints: balance,
    bonusPoints: 0,
    lockedPurchasedPoints: 0,
    isGoldMember: lawyerResult.data.is_gold_member,
    membershipTier: lawyerResult.data.membership_tier || 'free',
    goldActivatedAt: lawyerResult.data.gold_activated_at,
    transactions,
    pendingPayment: paymentResult.data || null,
  };
};

