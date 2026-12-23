
export const DOCUMENT_KEYS = [
  "cnic_front",
  "cnic_back",
  "bar_license_front",
  "bar_license_back",
];

// Convert Supabase stored values
export const toStoredValue = (item) =>
  typeof item === "string" ? item : (item?.value ?? "");

// Format education records
export const formatEducationRows = (education) => {
  if (!Array.isArray(education)) return [];

  return education.filter(Boolean).map((item) => ({
    degree: item.degree || "",
    institution: item.institution || "",
    year: item.year == null ? "" : String(item.year),
  }));
};

// Format experience records
export const formatExperienceRows = (experience) => {
  if (!Array.isArray(experience)) return [];

  return experience.filter(Boolean).map((item) => ({
    court: toStoredValue(item.court),
    years: item.years == null ? "" : String(item.years),
    role: item.role || "",
  }));
};

// Map uploaded document paths
export const formatDocumentPaths = (documents) =>
  Object.fromEntries(
    (documents || []).map((doc) => [
      `${doc.document_type}_path`,
      doc.file_path,
    ])
  );

// Validate onboarding form
export const validateLawyerForm = ({
  form,
  imageFile,
  documentFiles,
  hasLawyerProfile,
  maxCities,
  maxCategories,
}) => {
  if (!form.license_number.trim()) {
    return "Bar Council License Number is required.";
  }
  if (!form.cnic_no?.trim()) {
    return "CNIC number is required.";
  }

  if (!/^\d{5}-\d{7}-\d{1}$/.test(form.cnic_no)) {
    return "Please enter CNIC in this format: 12345-1234567-1.";
  }
  if (!hasLawyerProfile) {
    for (const key of DOCUMENT_KEYS) {
      if (!documentFiles[key] && !form[`${key}_path`]) {
        return `Please upload ${key.replaceAll("_", " ")}.`;
      }
    }
  }

  if (!imageFile && !form.avatar_url) {
    return "Please upload a professional profile photo.";
  }

  if (!form.name.trim()) {
    return "Full name is required.";
  }

  const phoneDigits = form.whatsapp_number.replace(/\D/g, "");

  if (!form.whatsapp_number.trim()) {
    return "WhatsApp / contact number is required.";
  }

  if (
    !/^[+0-9\s().-]+$/.test(form.whatsapp_number) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    return "Please enter a valid WhatsApp / contact number (7 to 15 digits).";
  }

  if (
    !form.bio.trim() ||
    form.bio.trim().length < 20 ||
    form.bio.trim().length > 500
  ) {
    return "Please write a short practice summary (20 to 500 characters).";
  }

  if (!form.gender) {
    return "Please select your gender.";
  }

  if (!form.court_type) {
    return "Please select your highest / primary court enrollment.";
  }

  if (!form.cities.length) {
    return "Please select at least 1 practice city (up to 3).";
  }

  if (form.cities.length > maxCities) {
    return `You can select a maximum of ${maxCities} practice cities.`;
  }

  if (!form.categories.length) {
    return "Please select at least 1 legal practice category (up to 5).";
  }

  if (form.categories.length > maxCategories) {
    return `You can select a maximum of ${maxCategories} legal practice categories.`;
  }

  return "";
};
