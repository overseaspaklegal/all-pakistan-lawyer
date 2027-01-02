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
import ProfileReviewModal from "../components/onboarding/ProfileReviewModal";
import { secureInputValue } from "../utils/inputSecurity";
import {
  toStoredValue,
  formatEducationRows,
  formatExperienceRows,
  formatDocumentPaths,
  validateLawyerForm,
} from "../utils/lawyerHelpers";
const PLAN_LIMITS = {
  free: { cities: 1, categories: 1 },
  basic: { cities: 3, categories: 3 },
  silver: { cities: 5, categories: 5 },
  gold: { cities: Infinity, categories: Infinity },
};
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
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    id: "",
    name: "",
    whatsapp_number: "",
    bio: "",
    gender: "",
    court_type: "",
    cnic_no: "",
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


  const [membershipTier, setMembershipTier] = useState("free");
  const [practiceLockedUntil, setPracticeLockedUntil] = useState(null);

  const planLimits = PLAN_LIMITS[membershipTier] || PLAN_LIMITS.free;

  const MAX_CITIES = planLimits.cities;
  const MAX_CATEGORIES = planLimits.categories;

  const isPracticeLocked =
    membershipTier === "free" &&
    practiceLockedUntil &&
    new Date(practiceLockedUntil) > new Date();
  const [submittedProfileId, setSubmittedProfileId] = useState(null);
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


  const handleCloseSuccessModal = async () => {
    const profileId = submittedProfileId;
    setSubmittedProfileId(null);
    await dispatch(fetchCurrentSession());
    if (profileId) {
      navigate(`/lawyer/profile/${profileId}`, { replace: true });
    }
  };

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

        if (error) throw error;

        let documentPaths = {};

        if (existingRow?.id) {
          const { data: existingDocuments, error: documentsError } =
            await supabase
              .from("lawyer_documents")
              .select("document_type, file_path")
              .eq("lawyer_id", existingRow.id);

          if (documentsError) throw documentsError;

          documentPaths = formatDocumentPaths(existingDocuments);
        }

        if (!active) return;



        const meta = user.user_metadata || {};
        const existingAvatar = existingRow?.avatar_url || "";
        const educationRows = formatEducationRows(existingRow?.education);

        const experienceRows = formatExperienceRows(
          existingRow?.experience_history
        );
        setMembershipTier(existingRow.membership_tier || "free");
        setPracticeLockedUntil(
          existingRow.practice_selection_locked_until || null
        );
        setForm({
          ...documentPaths,
          id: existingRow?.id || "",
          name: existingRow?.name || meta.full_name || "",
          whatsapp_number:
            existingRow?.whatsapp_number || meta.whatsapp_number || "",
          bio: existingRow?.bio || "",
          gender: toStoredValue(existingRow?.gender),
          court_type: toStoredValue(existingRow?.court_type),
          cnic_no: existingRow?.cnic_no || "",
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
            : [],

          categories: Array.isArray(existingRow?.categories)
            ? existingRow.categories
              .map(toStoredValue)
              .filter(Boolean)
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
    if (isPracticeLocked) return;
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
    if (isPracticeLocked) return;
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
    return validateLawyerForm({
      form,
      imageFile,

      documentFiles,
      hasLawyerProfile,
      maxCities: MAX_CITIES,
      maxCategories: MAX_CATEGORIES,
    });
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
      setPracticeLockedUntil(
        result.payload.practice_selection_locked_until || null
      );

      setMembershipTier(result.payload.membership_tier || "free");
      if (!hasLawyerProfile) {
        setSubmittedProfileId(result.payload.id);
      } else {
        await dispatch(fetchCurrentSession());
        navigate(`/lawyer/profile/${result.payload.id}`, {
          replace: true,
        });
      }
    } else {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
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

  const handlePasswordUpdate = async () => {
    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword.length > 72) {
      setPasswordError("Password cannot exceed 72 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      setPasswordLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordMessage("Password updated successfully.");
    } catch (error) {
      setPasswordError(error.message || "Unable to update password.");
    } finally {
      setPasswordLoading(false);
    }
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
              Your profile will appear in the Lawyers Directory immediately after approval.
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
            isPracticeLocked={isPracticeLocked}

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
          {hasLawyerProfile && (
            <section className="pt-8 border-t border-[#ece7dc]">
              <h2 className="text-lg font-bold text-[#142129]">
                Update Password
              </h2>

              <p className="text-sm text-[#64748b] mt-1 mb-5">
                Change your account password securely.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) =>
                        setNewPassword(secureInputValue("password", e.target.value))
                      }
                      placeholder="Enter new password"
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      className="w-full border border-[#d7dce0] rounded-xl px-4 py-3 pr-16 outline-none focus:border-[#0f766e]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0f766e]"
                    >
                      {showNewPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmNewPassword}
                      onChange={(e) =>
                        setConfirmNewPassword(secureInputValue("password", e.target.value))
                      }
                      placeholder="Confirm new password"
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      className="w-full border border-[#d7dce0] rounded-xl px-4 py-3 outline-none focus:border-[#0f766e]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0f766e]"
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
              </div>

              {passwordError && (
                <p className="text-sm text-red-600 mt-3">
                  {passwordError}
                </p>
              )}

              {passwordMessage && (
                <p className="text-sm text-green-600 mt-3">
                  {passwordMessage}
                </p>
              )}

              <button
                type="button"
                onClick={handlePasswordUpdate}
                disabled={passwordLoading || !newPassword || !confirmNewPassword}
                className="mt-5 px-6 py-3 rounded-xl bg-[#142129] hover:bg-[#203b50] text-white text-sm font-semibold disabled:opacity-50"
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </section>
          )}
        </form>
      </div>
      <ProfileReviewModal
        isOpen={Boolean(submittedProfileId)}
        onClose={handleCloseSuccessModal}

      />

    </div>
  );
}

