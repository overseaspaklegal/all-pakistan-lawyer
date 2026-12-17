import { supabase } from '../lib/supabaseClient';

export const createPaymentSession = async (purchaseType, points = null) => {
  const { data, error } = await supabase.functions.invoke(
    'create-payment-session',
    {
      body: {
        purchase_type: purchaseType,
        points,
      },
    }
  );

  if (error) throw error;
  if (data?.error) throw new Error(data.error);

  return data;
};