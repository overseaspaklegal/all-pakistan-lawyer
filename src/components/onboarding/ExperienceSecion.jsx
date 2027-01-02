
import React from "react";
import { secureInputValue } from "../../utils/inputSecurity";

export default function ExperienceSection({
  experience,
  courts,
  updateExperience,
  addExperienceRow,
  removeExperienceRow,
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#ece7dc] pb-2">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
            4. Court-Wise Practice Experience{" "}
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
        {experience.map((exp, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1">
                Court / Forum
              </label>
              <select
                value={exp.court}
                onChange={(e) =>
                  updateExperience(idx, "court", e.target.value)
                }
                className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
              >
                <option value="">Select court</option>
                {courts.map((court) => (
                  <option key={court.value} value={court.value}>
                    {court.court}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Years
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
                Designation / Law Firm / Chambers
              </label>
              <input
                type="text"
                maxLength={150}
                value={exp.role}
                onChange={(e) =>
                  updateExperience(
                    idx,
                    "role",
                    secureInputValue("experienceRole", e.target.value)
                  )
                }
                placeholder="e.g. Advocate High Court / Senior Partner"
                className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
              />
            </div>

            <div className="md:col-span-1 flex justify-end">
              {experience.length > 1 && (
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
  );
}
