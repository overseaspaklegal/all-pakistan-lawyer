import { supabase } from "../lib/supabaseClient";

// Database queries will be added after we agree on the Supabase schema.
export async function searchLawyers({ searchTerm = "", city = "", practice = "" } = {}) {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add the project URL and anon key to .env.");
  }

  // TODO: Implement against the approved lawyers/profiles schema.
  return { data: [], error: null, filters: { searchTerm, city, practice } };
}
