import React from "react";
import { secureInputValue } from "../../utils/inputSecurity";

export default function EducationSection({
  education,
  updateEducation,
  addEducationRow,
  removeEducationRow,
  currentYear,
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#ece7dc] pb-2">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
            5. Legal Education & Qualifications{" "}
            {/* <span className="text-red-600">*</span> */}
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
        {education.map((ed, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1">
                Degree / Qualification
              </label>
              <input
                type="text"
                maxLength={150}
                value={ed.degree}
                onChange={(e) =>
                  updateEducation(
                    idx,
                    "degree",
                    secureInputValue("educationDegree", e.target.value)
                  )
                }
                placeholder="e.g. LL.B (Hons) / LL.M"
                className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
              />
            </div>

            <div className="md:col-span-5">
              <label className="block text-xs font-semibold mb-1">
                University / Institution Name
              </label>
              <input
                type="text"
                maxLength={200}
                value={ed.institution}
                onChange={(e) =>
                  updateEducation(
                    idx,
                    "institution",
                    secureInputValue("educationInstitution", e.target.value)
                  )
                }
                placeholder="e.g. Punjab University Law College, Lahore"
                className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Passing Year
              </label>
              <input
                type="number"
                min="1950"
                max={currentYear}
                value={ed.year}
                onChange={(e) =>
                  updateEducation(idx, "year", e.target.value)
                }
                placeholder="e.g. 2014"
                className="w-full rounded-xl border border-[#cfd8dc] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
              />
            </div>

            <div className="md:col-span-1 flex justify-end">
              {education.length > 1 && (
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
  );
}