import React from "react";
import { secureInputValue } from "../../utils/inputSecurity";

const ProfessionalSummarySection = ({ form, setForm }) => {
  return (
    <>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-sm font-semibold">
          Professional Practice Summary{" "}
          <span className="text-red-600">*</span>
        </label>

        <span className="text-xs text-[#5c6b73]">
          {(form.bio || "").length} characters
        </span>
      </div>

      <textarea
        rows={3}
        maxLength={2000}
        value={form.bio || ""}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            bio: secureInputValue("bio", e.target.value),
          }))
        }
        placeholder="Summarize your legal standing, notable court practice, litigation focus, and client approach..."
        className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
      />
    </>
  );
};

export default ProfessionalSummarySection;