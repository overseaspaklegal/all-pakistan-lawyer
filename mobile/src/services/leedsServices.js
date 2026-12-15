
import { supabase } from "../lib/supabaseClient";

// Fetch leads matching the logged-in lawyer's profile


export const fetchLawyerLeads = async (userId) => {
    const { data, error } = await supabase.rpc("get_matching_leads");

    if (error) throw error;

    console.log("MATCHING LEADS:", data);

    return data || [];
};

export const claimLawyerLead = async (clientId) => {
    const { data, error } = await supabase.rpc("claim_lead", {
        p_client_id: clientId,
    });

    if (error) throw error;

    return data?.[0] || null;
};

export const fetchLeftoverLeads = async () => {
  const { data, error } = await supabase.rpc("get_leftover_leads");
  if (error) throw error;
  return data || [];
};

export const fetchMyLeads = async () => {
  const { data, error } = await supabase.rpc("get_my_leads");
  if (error) throw error;
  return data || [];
};
