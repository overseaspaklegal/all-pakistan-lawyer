import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { completeLawyerProfile } from "../features/lawyers/lawyersSlice";
import { fetchCurrentSession } from "../features/auth/authSlice";
import PAKISTAN_CITIES from "../../public/jsonData/JudicialCities.json";
import COURT_LEVELS from "../../public/jsonData/Courts.json";
import LEGAL_CATEGORIES from "../../public/jsonData/PracticeAreas.json";
import GENDER_OPTIONS from "../../public/jsonData/Genders.json";
import LANGUAGE_OPTIONS from "../../public/jsonData/Language.json";
const MAX_CITIES = 3;
const MAX_CATEGORIES = 5;
const CURRENT_YEAR = new Date().getFullYear();
export default function LawyerOnboardingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const topRef = useRef(null);
  const {
    user,
    hasLawyerProfile,
    loading: authLoading,
  } = useSelector((state) => state.auth);
  const { loading: saving, error: saveError } = useSelector(
    (state) => state.lawyers,
  );
  const [form, setForm] = useState({
    id: "",
    name: "",
    whatsapp_number: "",
    bio: "",
    gender: "",
    court_type: "",
    bar_council: "",
    license_number: "",
    cnic_front_path: "",
    cnic_back_path: "",
    bar_license_front_path: "",
    bar_license_back_path: "",
    chamber_address: "",
    practicing_since: "",
    total_experience_years: "",
    cities: [],
    categories: [],
    languages: [],
    education: [{ degree: "", institution: "", year: "" }],
    experience_history: [{ court: "", years: "", role: "" }],
    avatar_url: "",
  });
  const isProfileUpdate = Boolean(form.id);

  const [imageFile, setImageFile] = useState(null);
  const [documentFiles, setDocumentFiles] = useState({
    cnic_front: null,
    cnic_back: null,
    bar_license_front: null,
    bar_license_back: null,
  });

  const [imagePreview, setImagePreview] = useState("");
  const [formError, setFormError] = useState("");
  const [loadingRow, setLoadingRow] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/signin", { replace: true });
      return;
    }
    if (hasLawyerProfile) {
      navigate("/lawyer/onboarding", { replace: true });
    }
  }, [authLoading, user, hasLawyerProfile, navigate]);

  useEffect(() => {
    let active = true;
    const toStoredValue = (item) =>
      typeof item === "string" ? item : (item?.value ?? "");
    async function loadExistingDraft() {
      if (!user) {
        setLoadingRow(false);
        return;
      }
      setLoadingRow(true);
      try {
        const { data: existingRow, error } = await supabase
          .from("lawyers")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();
        const { data: existingDocuments, error: documentsError } =
          await supabase
            .from("lawyer_documents")
            .select("document_type, file_path")
            .eq("lawyer_id", existingRow.id);
        if (documentsError) throw documentsError;
        const documentPaths = Object.fromEntries(
          (existingDocuments || []).map((doc) => [
            `${doc.document_type}_path`,
            doc.file_path,
          ]),
        );
        if (error) throw error;
        if (!active) return;
        const meta = user.user_metadata || {};
        const existingAvatar = existingRow?.avatar_url || "";
        const educationRows = Array.isArray(existingRow?.education)
          ? existingRow.education.filter(Boolean).map((item) => ({
            degree: item.degree || "",
            institution: item.institution || "",
            year: item.year == null ? "" : String(item.year),
          }))
          : [];
        const experienceRows = Array.isArray(existingRow?.experience_history)
          ? existingRow.experience_history.filter(Boolean).map((item) => ({
            court: toStoredValue(item.court),
            years: item.years == null ? "" : String(item.years),
            role: item.role || "",
          }))
          : [];

        setForm({
          id: existingRow?.id || "",
          apl_id: existingRow?.apl_id || "",
          name: existingRow?.name || meta.full_name || "",
          whatsapp_number:
            existingRow?.whatsapp_number || meta.whatsapp_number || "",
          bio: existingRow?.bio || "",
          gender: toStoredValue(existingRow?.gender),
          court_type: toStoredValue(existingRow?.court_type),
          bar_council: existingRow?.bar_council || "",
          chamber_address: existingRow?.chamber_address || "",
          practicing_since: existingRow?.practicing_since
            ? String(existingRow.practicing_since)
            : "",
          total_experience_years:
            existingRow?.total_experience_years !== null &&
              existingRow?.total_experience_years !== undefined
              ? String(existingRow.total_experience_years)
              : "",
          cities: Array.isArray(existingRow?.cities)
            ? existingRow.cities
              .map(toStoredValue)
              .filter(Boolean)
              .slice(0, MAX_CITIES)
            : [],
          categories: Array.isArray(existingRow?.categories)
            ? existingRow.categories
              .map(toStoredValue)
              .filter(Boolean)
              .slice(0, MAX_CATEGORIES)
            : [],
          languages: Array.isArray(existingRow?.languages)
            ? existingRow.languages.map(toStoredValue).filter(Boolean)
            : [],
          education: educationRows.length
            ? educationRows
            : [{ degree: "", institution: "", year: "" }],
          experience_history: experienceRows.length
            ? experienceRows
            : [{ court: "", years: "", role: "" }],
          avatar_url: existingAvatar,
          license_number: existingRow?.license_number || "",
          
        });

        setImagePreview(existingAvatar);
        setFormError("");
      } catch (error) {
        console.error("LOAD LAWYER DRAFT ERROR:", error);
        if (active) {
          setFormError(
            "Could not load your saved profile details. Please refresh and try again.",
          );
        }
      } finally {
        if (active) setLoadingRow(false);
      }
    }
    loadExistingDraft();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const scrollToTopError = (msg) => {
    setFormError(msg);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      scrollToTopError("Please upload a JPG, PNG, or WebP profile photo.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      scrollToTopError("Profile photo must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setFormError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAddSelectItem = (field, value, maxAllowed) => {
    if (!value) return;
    const selectedItems = form[field] || [];
    if (selectedItems.includes(value)) return;

    if (selectedItems.length >= maxAllowed) {
      scrollToTopError(
        `Maximum ${maxAllowed} ${field === "cities" ? "practice cities" : "practice categories"} allowed.`,
      );
      return;
    }

    setFormError("");
    setForm((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), value],
    }));
  };

  const handleRemoveSelectItem = (field, value) => {
    setFormError("");

    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== value),
    }));
  };

  const toggleLanguage = (lang) => {
    setFormError("");
    setForm((prev) => {
      const exists = prev.languages.includes(lang);

      return {
        ...prev,

        languages: exists
          ? prev.languages.filter((l) => l !== lang)
          : [...prev.languages, lang],
      };
    });
  };

  const handlePracticingSinceChange = (val) => {
    const yearNum = Number(val);

    const autoYears =
      val.length === 4 && yearNum >= 1950 && yearNum <= CURRENT_YEAR
        ? String(Math.max(0, CURRENT_YEAR - yearNum))
        : form.total_experience_years;

    setForm((prev) => ({
      ...prev,

      practicing_since: val,

      total_experience_years: autoYears,
    }));
  };

  // Dynamic Education handlers

  const updateEducation = (idx, key, val) => {
    setForm((prev) => ({
      ...prev,

      education: prev.education.map((item, i) =>
        i === idx ? { ...item, [key]: val } : item,
      ),
    }));
  };

  const addEducationRow = () => {
    setForm((prev) => ({
      ...prev,

      education: [...prev.education, { degree: "", institution: "", year: "" }],
    }));
  };

  const removeEducationRow = (idx) => {
    if (form.education.length <= 1) return;

    setForm((prev) => ({
      ...prev,

      education: prev.education.filter((_, i) => i !== idx),
    }));
  };

  // Dynamic Experience handlers

  const updateExperience = (idx, key, val) => {
    setForm((prev) => ({
      ...prev,

      experience_history: prev.experience_history.map((item, i) =>
        i === idx ? { ...item, [key]: val } : item,
      ),
    }));
  };

  const addExperienceRow = () => {
    setForm((prev) => ({
      ...prev,

      experience_history: [
        ...prev.experience_history,
        { court: "", years: "", role: "" },
      ],
    }));
  };

  const removeExperienceRow = (idx) => {
    if (form.experience_history.length <= 1) return;

    setForm((prev) => ({
      ...prev,

      experience_history: prev.experience_history.filter((_, i) => i !== idx),
    }));
  };

  const validateAllMandatory = () => {
    if (!form.license_number.trim()) {
      return "Bar Council License Number is required.";
    }

    const documentKeys = [
      "cnic_front",
      "cnic_back",
      "bar_license_front",
      "bar_license_back",
    ];

    if (!isProfileUpdate) {
  for (const key of documentKeys) {
    if (!documentFiles[key] && !form[`${key}_path`]) {
      return `Please upload ${key.replaceAll("_", " ")}.`;
    }
  }
}
    if (!imageFile && !form.avatar_url)
      return "Please upload a professional profile photo.";
    if (!form.name.trim()) return "Full name is required.";

    const phoneDigits = form.whatsapp_number.replace(/\D/g, "");
    if (!form.whatsapp_number.trim())
      return "WhatsApp / contact number is required.";
    if (
      !/^[+0-9\s().-]+$/.test(form.whatsapp_number) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      return "Please enter a valid WhatsApp / contact number (7 to 15 digits).";
    }

    if (!form.bio.trim() || form.bio.trim().length < 20) {
      return "Please write a short practice summary (at least 20 characters).";
    }
    if (!form.gender) return "Please select your gender.";
    if (!form.court_type)
      return "Please select your highest / primary court enrollment.";
    if (!form.bar_council.trim())
      return "Bar Council / Bar Association name is required.";
    if (!form.chamber_address.trim())
      return "Chamber / office address is required.";

    const since = Number(form.practicing_since);
    if (!Number.isInteger(since) || since < 1950 || since > CURRENT_YEAR) {
      return `Enter a valid "Practicing Since" year between 1950 and ${CURRENT_YEAR}.`;
    }

    const totalYears = Number(form.total_experience_years);
    if (
      form.total_experience_years === "" ||
      !Number.isInteger(totalYears) ||
      totalYears < 0 ||
      totalYears > 75
    ) {
      return "Please enter valid total years of experience (0 to 75).";
    }
    if (totalYears > CURRENT_YEAR - since) {
      return "Total experience cannot exceed the years since your practicing-start year.";
    }

    if (!form.cities.length)
      return "Please select at least 1 practice city (up to 3).";
    if (form.cities.length > MAX_CITIES)
      return `You can select a maximum of ${MAX_CITIES} practice cities.`;
    if (!form.categories.length)
      return "Please select at least 1 legal practice category (up to 5).";
    if (form.categories.length > MAX_CATEGORIES)
      return `You can select a maximum of ${MAX_CATEGORIES} legal practice categories.`;
    if (!form.languages.length)
      return "Please select at least 1 spoken language.";

    for (let i = 0; i < form.education.length; i += 1) {
      const ed = form.education[i];
      if (
        !ed.degree?.trim() ||
        !ed.institution?.trim() ||
        !String(ed.year ?? "").trim()
      ) {
        return `Please complete all fields in Education entry #${i + 1} (Degree, Institution, and Year).`;
      }
      const passingYear = Number(ed.year);
      if (
        !Number.isInteger(passingYear) ||
        passingYear < 1950 ||
        passingYear > CURRENT_YEAR
      ) {
        return `Enter a valid passing year between 1950 and ${CURRENT_YEAR} in Education entry #${i + 1}.`;
      }
    }

    for (let i = 0; i < form.experience_history.length; i += 1) {
      const exp = form.experience_history[i];
      if (!exp.court || !String(exp.years ?? "").trim() || !exp.role?.trim()) {
        return `Please complete all fields in Court Experience entry #${i + 1} (Court, Years, and Role/Chambers).`;
      }
      const years = Number(exp.years);
      if (!Number.isInteger(years) || years < 0 || years > 70) {
        return `Enter valid court experience years (0 to 70) in entry #${i + 1}.`;
      }
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || loadingRow) return;

    setFormError("");

    const validationError = validateAllMandatory();

    if (validationError) {
      scrollToTopError(validationError);

      return;
    }

    const result = await dispatch(
      completeLawyerProfile({
        lawyerData: form,
        imageFile,
        documentFiles: isProfileUpdate ? {} : documentFiles,
      }),
    );

    if (completeLawyerProfile.fulfilled.match(result)) {
      await dispatch(fetchCurrentSession());

      navigate("/lawyers-directory", { replace: true });
    } else {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (authLoading || loadingRow) {
    return (
      <div className="min-h-screen bg-[#f7f4ed] text-[#142129] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#0f766e] border-t-transparent rounded-full animate-spin mx-auto mb-3" />

          <p className="text-sm font-medium text-[#4a5a64]">
            Loading advocate profile workspace...
          </p>
        </div>
      </div>
    );
  }

  const handleDocumentChange = (key, file) => {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      scrollToTopError("Only JPG, PNG, WebP and PDF files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      scrollToTopError("Each document must be 5 MB or smaller.");
      return;
    }

    setFormError("");

    setDocumentFiles((prev) => ({
      ...prev,
      [key]: file,
    }));
  };

  return (
    <div
      ref={topRef}
      className="min-h-screen bg-[#f7f4ed] text-[#142129] py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header Bar */}

        <div className="bg-[#142129] text-[#f7f4ed] rounded-t-2xl px-6 sm:px-10 py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-[#b47b00]">
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-[#0f766e]/30 text-[#7ee2d8] border border-[#0f766e]/50">
              Advocate Verification & Directory Listing
            </span>

            <h1 className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight">
              Complete Your Professional Profile
            </h1>

            <p className="text-sm text-[#cbd5db] mt-1">
              All fields are mandatory. Your profile goes live in the public
              directory immediately after submission.
            </p>
          </div>

          {user?.email && (
            <div className="text-xs bg-white/10 border border-white/15 px-3.5 py-2 rounded-xl text-[#e6edf0] self-start sm:self-center">
              Signed in as{" "}
              <span className="font-semibold text-white">{user.email}</span>
            </div>
          )}
        </div>

        {/* Main Card */}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-t-0 border-[#e2dcd0] rounded-b-2xl px-6 sm:px-10 py-8 shadow-sm space-y-9"
        >
          {(formError || saveError) && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3.5 text-sm text-red-800 font-medium">
              {formError || saveError}
            </div>
          )}

          {/* SECTION 1: PHOTO + BASIC IDENTITY + SUMMARY */}

          <section className="space-y-6">
            <div className="border-b border-[#ece7dc] pb-2">
              <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
                1. Identity, Photo & Practice Summary
              </h2>
            </div>

            {/* Top Photo Upload with Preview */}

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1]">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#e9e3d5] border-2 border-[#0f766e] flex items-center justify-center shrink-0 shadow-xs">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Advocate Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-semibold text-[#5c6b73] text-center px-2">
                    No Photo
                  </span>
                )}
              </div>

              <div className="flex-1 space-y-1.5">
                <label className="block text-sm font-bold text-[#142129]">
                  Official Advocate Photograph{" "}
                  <span className="text-red-600">*</span>
                </label>

                <p className="text-xs text-[#526069]">
                  Upload a clear, formal headshot (in coat/tie or professional
                  attire). JPG, PNG, or WebP up to 5 MB.
                </p>

                <div className="pt-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#142129] hover:bg-[#22343f] text-white text-xs font-semibold cursor-pointer transition">
                    <span>
                      {imagePreview ? "Change Photo" : "Upload Photo"}
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Name, Phone, Gender */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Full Name (with Title) <span className="text-red-600">*</span>
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Advocate Muhammad Afzal"
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  WhatsApp / Direct Phone{" "}
                  <span className="text-red-600">*</span>
                </label>

                <input
                  type="tel"
                  value={form.whatsapp_number}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      whatsapp_number: e.target.value,
                    }))
                  }
                  placeholder="0300-1234567"
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Gender <span className="text-red-600">*</span>
                </label>

                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gender: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                >
                  <option value="">Select gender</option>

                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.gender}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Summary right after Name & Phone */}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">
                  Professional Practice Summary{" "}
                  <span className="text-red-600">*</span>
                </label>

                <span className="text-xs text-[#5c6b73]">
                  {form.bio.length} characters
                </span>
              </div>

              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bio: e.target.value }))
                }
                placeholder="Summarize your legal standing, notable court practice, litigation focus, and client approach..."
                className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
              />
            </div>
          </section>

          {/* SECTION 2: PRACTICE JURISDICTIONS (CITIES & CATEGORIES DROPDOWNS) */}

          <section className="space-y-6">
            <div className="border-b border-[#ece7dc] pb-2">
              <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
                2. Practice Cities & Legal Categories
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Practice Cities Dropdown + Top Selected Row */}

              <div className="p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-bold text-[#142129]">
                      Practice Cities <span className="text-red-600">*</span>
                    </label>

                    <span className="text-xs font-semibold text-[#0f766e]">
                      {form.cities.length} / {MAX_CITIES} selected
                    </span>
                  </div>

                  {/* Selected Cities Row on Top */}

                  <div className="min-h-[38px] flex flex-wrap gap-2 mb-3">
                    {form.cities.length === 0 ? (
                      <span className="text-xs text-[#6d7c85] italic self-center">
                        No cities selected yet (choose up to 3 below)
                      </span>
                    ) : (
                      form.cities.map((city) => (
                        <span
                          key={city}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0f766e] text-white"
                        >
                          {city}

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveSelectItem("cities", city)
                            }
                            aria-label={`Remove ${city}`}
                            className="hover:text-red-200 font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <select
                  value=""
                  disabled={form.cities.length >= MAX_CITIES}
                  onChange={(e) =>
                    handleAddSelectItem("cities", e.target.value, MAX_CITIES)
                  }
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white disabled:bg-gray-100 focus:outline-none focus:border-[#0f766e]"
                >
                  <option value="">
                    {form.cities.length >= MAX_CITIES
                      ? "Maximum 3 cities selected"
                      : "+ Select a city to add..."}
                  </option>

                  {PAKISTAN_CITIES.filter((c) => !form.cities.includes(c.value))

                    .map((city) => (
                      <option key={city.value} value={city.value}>
                        {city.city}
                      </option>
                    ))}
                </select>
              </div>

              {/* Legal Categories Dropdown + Top Selected Row */}

              <div className="p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-bold text-[#142129]">
                      Practice Categories{" "}
                      <span className="text-red-600">*</span>
                    </label>

                    <span className="text-xs font-semibold text-[#9a6b00]">
                      {form.categories.length} / {MAX_CATEGORIES} selected
                    </span>
                  </div>

                  {/* Selected Categories Row on Top */}

                  <div className="min-h-[38px] flex flex-wrap gap-2 mb-3">
                    {form.categories.length === 0 ? (
                      <span className="text-xs text-[#6d7c85] italic self-center">
                        No categories selected yet (choose up to 5 below)
                      </span>
                    ) : (
                      form.categories.map((cat) => (
                        <span
                          key={cat}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#b47b00] text-white"
                        >
                          {cat}

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveSelectItem("categories", cat)
                            }
                            aria-label={`Remove ${cat}`}
                            className="hover:text-red-200 font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <select
                  value=""
                  disabled={form.categories.length >= MAX_CATEGORIES}
                  onChange={(e) =>
                    handleAddSelectItem(
                      "categories",
                      e.target.value,
                      MAX_CATEGORIES,
                    )
                  }
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white disabled:bg-gray-100 focus:outline-none focus:border-[#b47b00]"
                >
                  <option value="">
                    {form.categories.length >= MAX_CATEGORIES
                      ? "Maximum 5 categories selected"
                      : "+ Select a legal category to add..."}
                  </option>

                  {LEGAL_CATEGORIES.filter(
                    (cat) => !form.categories.includes(cat.value),
                  )

                    .map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.category}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 3: BAR STANDING, TENURE & LANGUAGES */}

          <section className="space-y-6">
            <div className="border-b border-[#ece7dc] pb-2">
              <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
                3. Bar Enrollment, Tenure & Languages
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Highest Court Level <span className="text-red-600">*</span>
                </label>

                <select
                  value={form.court_type}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, court_type: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                >
                  <option value="">Select court</option>

                  {COURT_LEVELS.map((court) => (
                    <option key={court.value} value={court.value}>
                      {court.court}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Bar Council License Number *
                </label>

                <input
                  type="text"
                  value={form.license_number}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      license_number: e.target.value,
                    }))
                  }
                  placeholder="Enter your license number"
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Bar Council / Association{" "}
                  <span className="text-red-600">*</span>
                </label>

                <input
                  type="text"
                  value={form.bar_council}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      bar_council: e.target.value,
                    }))
                  }
                  placeholder="e.g. Punjab Bar Council / LHCBA"
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Practicing Since (Year){" "}
                  <span className="text-red-600">*</span>
                </label>

                <input
                  type="number"
                  min="1950"
                  max={CURRENT_YEAR}
                  value={form.practicing_since}
                  onChange={(e) => handlePracticingSinceChange(e.target.value)}
                  placeholder="e.g. 2015"
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Total Experience (Years){" "}
                  <span className="text-red-600">*</span>
                </label>

                <input
                  type="number"
                  min="0"
                  max="75"
                  value={form.total_experience_years}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      total_experience_years: e.target.value,
                    }))
                  }
                  placeholder="e.g. 11"
                  className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Chamber / Office Address <span className="text-red-600">*</span>
              </label>

              <input
                type="text"
                value={form.chamber_address}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    chamber_address: e.target.value,
                  }))
                }
                placeholder="e.g. Chamber #42, Aiwan-e-Adl, Lower Mall, Lahore"
                className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold">
                  Languages Spoken <span className="text-red-600">*</span>
                </label>

                <span className="text-xs text-[#5c6b73]">
                  {form.languages.length} selected
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {LANGUAGE_OPTIONS.map((lang) => {
                  const active = form.languages.includes(lang.value);

                  return (
                    <button
                      type="button"
                      key={lang.value}
                      onClick={() => toggleLanguage(lang.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${active
                          ? "bg-[#142129] text-white border-[#142129]"
                          : "bg-[#f7f4ed] text-[#142129] border-[#dcd5c7] hover:border-[#142129]"
                        }`}
                    >
                      {lang.language}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
{!isProfileUpdate && (
          <section className="space-y-5">
            <div className="border-b border-[#ece7dc] pb-2">
              <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
                4. Identity & Bar License Verification
              </h2>
              <p className="text-xs text-[#5c6b73] mt-1">
                Upload clear copies of your CNIC and Bar Council License.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { key: "cnic_front", label: "CNIC Front" },
                { key: "cnic_back", label: "CNIC Back" },
                { key: "bar_license_front", label: "Bar License Front" },
                { key: "bar_license_back", label: "Bar License Back" },
              ].map((doc) => (
                <div
                  key={doc.key}
                  className="p-5 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1]"
                >
                  <label className="block text-sm font-bold mb-2">
                    {doc.label} <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) =>
                      handleDocumentChange(doc.key, e.target.files?.[0])
                    }
                    className="w-full text-xs cursor-pointer"
                  />

                  <p className="text-xs text-[#0f766e] mt-2 ">
                    {documentFiles[doc.key]?.name ||
                      (form[`${doc.key}_path`]
                        ? "Previously uploaded document saved"
                        : "No document selected")}
                  </p>

                  <p className="text-xs text-[#6d7c85] mt-1 ">
                    JPG, PNG, WebP or PDF · Maximum 5 MB
                  </p>
                </div>
              ))}
            </div>
          </section>

)}
          {/* SECTION 4: MULTIPLE COURT EXPERIENCE */}

          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#ece7dc] pb-2">
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
                  4. Court-Wise Practice Experience{" "}
                  <span className="text-red-600">*</span>
                </h2>

                <p className="text-xs text-[#5c6b73]">
                  Add separate entries for Sessions Court, High Court, Supreme
                  Court, or specialized tribunals.
                </p>
              </div>

              <button
                type="button"
                onClick={addExperienceRow}
                className="px-3.5 py-1.5 rounded-xl bg-[#e6f3f2] hover:bg-[#d2eae8] text-[#0f5c5c] text-xs font-bold transition cursor-pointer"
              >
                + Add More Experience
              </button>
            </div>

            <div className="space-y-3">
              {form.experience_history.map((exp, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] items-end"
                >
                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold mb-1">
                      Court / Forum *
                    </label>

                    <select
                      value={exp.court}
                      onChange={(e) =>
                        updateExperience(idx, "court", e.target.value)
                      }
                      className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                    >
                      <option value="">Select court</option>

                      {COURT_LEVELS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.court}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold mb-1">
                      Years *
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="70"
                      value={exp.years}
                      onChange={(e) =>
                        updateExperience(idx, "years", e.target.value)
                      }
                      placeholder="e.g. 5"
                      className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                    />
                  </div>

                  <div className="md:col-span-5">
                    <label className="block text-xs font-semibold mb-1">
                      Designation / Law Firm / Chambers *
                    </label>

                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        updateExperience(idx, "role", e.target.value)
                      }
                      placeholder="e.g. Advocate High Court / Senior Partner"
                      className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                    />
                  </div>

                  <div className="md:col-span-1 flex justify-end">
                    {form.experience_history.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExperienceRow(idx)}
                        className="px-2.5 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 5: MULTIPLE EDUCATION */}

          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#ece7dc] pb-2">
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
                  5. Legal Education & Qualifications{" "}
                  <span className="text-red-600">*</span>
                </h2>

                <p className="text-xs text-[#5c6b73]">
                  Add your LLB, LLM, Bar-at-Law, or other academic credentials
                  with institution names.
                </p>
              </div>

              <button
                type="button"
                onClick={addEducationRow}
                className="px-3.5 py-1.5 rounded-xl bg-[#e6f3f2] hover:bg-[#d2eae8] text-[#0f5c5c] text-xs font-bold transition cursor-pointer"
              >
                + Add More Education
              </button>
            </div>

            <div className="space-y-3">
              {form.education.map((ed, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] items-end"
                >
                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold mb-1">
                      Degree / Qualification *
                    </label>

                    <input
                      type="text"
                      value={ed.degree}
                      onChange={(e) =>
                        updateEducation(idx, "degree", e.target.value)
                      }
                      placeholder="e.g. LL.B (Hons) / LL.M"
                      className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                    />
                  </div>

                  <div className="md:col-span-5">
                    <label className="block text-xs font-semibold mb-1">
                      University / Institution Name *
                    </label>

                    <input
                      type="text"
                      value={ed.institution}
                      onChange={(e) =>
                        updateEducation(idx, "institution", e.target.value)
                      }
                      placeholder="e.g. Punjab University Law College, Lahore"
                      className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold mb-1">
                      Passing Year *
                    </label>

                    <input
                      type="number"
                      min="1950"
                      max={CURRENT_YEAR}
                      value={ed.year}
                      onChange={(e) =>
                        updateEducation(idx, "year", e.target.value)
                      }
                      placeholder="e.g. 2014"
                      className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
                    />
                  </div>

                  <div className="md:col-span-1 flex justify-end">
                    {form.education.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducationRow(idx)}
                        className="px-2.5 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SUBMIT BAR */}

          <div className="pt-6 border-t border-[#ece7dc] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-[#526069]">
              By submitting, you confirm that your bar enrollment and practice
              details are accurate.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 rounded-xl bg-[#0f766e] hover:bg-[#0b5d57] disabled:opacity-60 text-white text-sm font-bold tracking-wide shadow-sm transition cursor-pointer"
            >
              {saving
                ? "Publishing Advocate Profile..."
                : "Verify & Publish Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
