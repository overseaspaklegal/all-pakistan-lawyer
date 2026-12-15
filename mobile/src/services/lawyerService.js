
import { supabase } from '../lib/supabaseClient';

export const fetchMyLawyerProfile = async (userId) => {
  if (!userId) {
    throw new Error('User ID is required.');
  }

  const { data, error } = await supabase
    .from('lawyers')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Lawyer profile not found.');
  }

  return data;
};
