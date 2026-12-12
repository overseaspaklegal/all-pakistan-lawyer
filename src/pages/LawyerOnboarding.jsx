import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { completeLawyerProfile } from "../features/lawyers/lawyersSlice";
import { fetchCurrentSession } from "../features/auth/authSlice";
import PAKISTAN_CITIES from "../../public/jsonData/JudicialCities.json";
import COURT_LEVELS from "../../public/jsonData/Courts.json";
import LEGAL_CATEGORIES from "../../public/jsonData/PracticeAreas.json";
import LANGUAGE_OPTIONS from "../../public/jsonData/Language.json";
import EducationSection from "../components/onboarding/EducationSection";
import ExperienceSection from "../components/onboarding/ExperienceSecion";
import ProfilePhotoSection from "../components/onboarding/ProfilePhotoSection";
import DocumentsSection from "../components/onboarding/DocumentSection";
import PracticeAreasSection from "../components/onboarding/PracticeAreasSection";
import BarEnrollmentSection from "../components/onboarding/BarEnrollmentSection";
import PersonalInformationSection from "../components/onboarding/PersonalInformationSection";
import ProfessionalSummarySection from "../components/onboarding/ProfessionalSummarySection";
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
    total_experience_years: "",
    cities: [],
    categories: [],
    languages: [],
    education: [{ degree: "", institution: "", year: "" }],
    experience_history: [{ court: "", years: "", role: "" }],
    avatar_url: "",
  });
  
 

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

    if (!hasLawyerProfile) {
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



    const totalYears = Number(form.total_experience_years);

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
        documentFiles: hasLawyerProfile ? {} : documentFiles,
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

          <ProfilePhotoSection
            imagePreview={imagePreview}
            handleImageChange={handleImageChange}
          />
<PersonalInformationSection
  form={form}
  setForm={setForm}
/>
  <ProfessionalSummarySection
  form={form}
  setForm={setForm}
/>
          {/* SECTION 2: PRACTICE JURISDICTIONS (CITIES & CATEGORIES DROPDOWNS) */}

          <PracticeAreasSection
            form={form}
            cities={PAKISTAN_CITIES}
            categories={LEGAL_CATEGORIES}
            maxCities={MAX_CITIES}
            maxCategories={MAX_CATEGORIES}
            handleAddSelectItem={handleAddSelectItem}
            handleRemoveSelectItem={handleRemoveSelectItem}
          />

          {/* SECTION 3: BAR STANDING, TENURE & LANGUAGES */}

          <BarEnrollmentSection
            form={form}
            setForm={setForm}
            courts={COURT_LEVELS}
            languages={LANGUAGE_OPTIONS}
            toggleLanguage={toggleLanguage}
          />
          {!hasLawyerProfile && (
            <DocumentsSection
              documentFiles={documentFiles}
              form={form}
              handleDocumentChange={handleDocumentChange}
            />
          )}
          {/* SECTION 4: MULTIPLE COURT EXPERIENCE */}

          <ExperienceSection
            experience={form.experience_history}
            courts={COURT_LEVELS}
            updateExperience={updateExperience}
            addExperienceRow={addExperienceRow}
            removeExperienceRow={removeExperienceRow}
          />

          {/* SECTION 5: MULTIPLE EDUCATION */}

          <EducationSection
            education={form.education}
            updateEducation={updateEducation}
            addEducationRow={addEducationRow}
            removeEducationRow={removeEducationRow}
            currentYear={CURRENT_YEAR}
          />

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
