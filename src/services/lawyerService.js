
import { supabase } from "../lib/supabaseClient";

// ==========================================
// CONSTANTS
// ==========================================

const DOCUMENT_KEYS = [
  "cnic_front",
  "cnic_back",
  "bar_license_front",
  "bar_license_back",
];

const ALLOWED_DOCUMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

// ==========================================
// LAWYER QUERIES
// ==========================================

export async function searchLawyers({
  searchTerm = "",
  city = "",
  practice = "",
} = {}) {
  const filters = { searchTerm, city, practice };

  return {
    data: [],
    error: null,
    filters,
  };
}

export const getLawyerById = async (id) => {
  if (!id) throw new Error("Lawyer ID is required");

  const { data, error } = await supabase
    .from("lawyers")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
};

// ==========================================
// FETCH LAWYERS
// ==========================================

export const fetchLawyersService = async ({
  filters = {},
  page = 1,
  pageSize = 12,
}) => {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("lawyers")
    .select("*", { count: "exact" })
    .eq("is_profile_complete", true)
    .eq("status", "active")
    .order("is_gold_member", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.city) query = query.eq("city", filters.city);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.gender) query = query.eq("gender", filters.gender);
  if (filters.court) query = query.eq("court_type", filters.court);

  if (filters.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }

  const { data, count, error } = await query;

  if (error) throw error;

  return {
    data: data || [],
    totalCount: count || 0,
    page,
    pageSize,
  };
};

// ==========================================
// AUTH
// ==========================================

export const getCurrentLawyerUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Session expired. Please sign in again.");
  }

  return user;
};

// ==========================================
// APL ID
// ==========================================

export const generateAplId = async () => {
  let aplId;
  let exists = true;

  while (exists) {
    const random = Math.floor(1000 + Math.random() * 9000);
    aplId = `APL_${random}`;

    const { data, error } = await supabase
      .from("lawyers")
      .select("id")
      .eq("apl_id", aplId)
      .maybeSingle();

    if (error) throw error;

    exists = !!data;
  }

  return aplId;
};

// ==========================================
// PROFILE PHOTO UPLOAD
// ==========================================

export const uploadLawyerPhoto = async (file, userId) => {
  if (!file) throw new Error("No photo provided.");

  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Image must be smaller than 2MB.");
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Only JPG, PNG, or WebP images are allowed.");
  }

  const extension = file.name.split(".").pop();

  const path = `${userId}/avatar-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}.${extension}`;

  const { error } = await supabase.storage
    .from("lawyer-avatars")
    .upload(path, file, {
      upsert: false,
      contentType: file.type,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("lawyer-avatars")
    .getPublicUrl(path);

  return data.publicUrl;
};

// ==========================================
// DOCUMENT UPLOAD
// ==========================================

export const uploadLawyerDocuments = async ({
  documentFiles = {},
  lawyerData = {},
  userId,
  isProfileUpdate = false,
}) => {
  const documentPaths = {};

  for (const key of DOCUMENT_KEYS) {
    const existingPath = lawyerData[`${key}_path`] || null;
    const file = documentFiles[key];

    if (!isProfileUpdate && !file && !existingPath) {
      throw new Error(`${key.replaceAll("_", " ")} is required.`);
    }

    if (!file) {
      documentPaths[`${key}_path`] = existingPath;
      continue;
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      throw new Error("Only JPG, PNG, WebP and PDF are allowed.");
    }

    if (file.size > MAX_DOCUMENT_SIZE) {
      throw new Error("Each document must be 5MB or smaller.");
    }

    const extension = file.name.split(".").pop().toLowerCase();

    const path = `${userId}/${key}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const { error } = await supabase.storage
      .from("lawyer-documents")
      .upload(path, file, {
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw new Error(`${key} upload failed: ${error.message}`);
    }

    documentPaths[`${key}_path`] = path;
  }

  return documentPaths;
};

// ==========================================
// SAVE DOCUMENT RECORDS
// ==========================================

export const saveLawyerDocuments = async ({
  lawyerId,
  documentPaths,
}) => {
  const documents = DOCUMENT_KEYS
    .filter((key) => documentPaths[`${key}_path`])
    .map((key) => ({
      lawyer_id: lawyerId,
      document_type: key,
      file_path: documentPaths[`${key}_path`],
    }));

  if (!documents.length) return;

  const { error } = await supabase
    .from("lawyer_documents")
    .upsert(documents, {
      onConflict: "lawyer_id,document_type",
    });

  if (error) throw error;
};

// ==========================================
// FETCH LAWYER DOCUMENTS
// ==========================================

export const fetchLawyerDocuments = async (lawyerId) => {
  if (!lawyerId) throw new Error("Lawyer ID is required.");

  const { data, error } = await supabase
    .from("lawyer_documents")
    .select("*")
    .eq("lawyer_id", lawyerId);

  if (error) throw error;

  return data || [];
};

// ==========================================
// INSERT / UPDATE LAWYER PROFILE
// ==========================================

export const saveLawyerProfile = async (payload) => {
  const { data, error } = await supabase
    .from("lawyers")
    .upsert(payload, {
      onConflict: "user_id",
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};

// ==========================================
// ADD NEW LAWYER
// ==========================================

export const insertLawyer = async (payload) => {
  const { data, error } = await supabase
    .from("lawyers")
    .insert([payload])
    .select()
    .single();

  if (error) throw error;

  return data;
};
