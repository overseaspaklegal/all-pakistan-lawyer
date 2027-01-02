
const FIELD_LIMITS = {
  fullName: 100,
  email: 254,
  whatsappNumber: 16,
  password: 72,
  bio: 2000,
  experienceRole: 150,
  educationDegree: 150,
educationInstitution: 200,
licenseNumber: 100,
cnic: 15,
chamberAddress: 300,
};

export const secureInputValue = (name, value) => {
  const limit = FIELD_LIMITS[name];

  if (!limit || typeof value !== "string") return value;

  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .slice(0, limit);
};
