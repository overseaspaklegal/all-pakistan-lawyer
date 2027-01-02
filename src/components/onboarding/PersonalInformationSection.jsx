
import React from "react";
import { secureInputValue } from "../../utils/inputSecurity";

const GENDER_OPTIONS = [
  { value: "Male", gender: "Male" },
  { value: "Female", gender: "Female" },
];

const PersonalInformationSection = ({ form, setForm }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div>
        <label className="block text-sm font-semibold mb-1.5">
          Full Name (with Title) <span className="text-red-600">*</span>
        </label>

        <input
          type="text"
          maxLength={100}
          value={form.name || ""}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              name: secureInputValue("fullName", e.target.value),
            }))
          }
          placeholder="Advocate Muhammad Afzal"
          className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1.5">
          WhatsApp / Direct Phone <span className="text-red-600">*</span>
        </label>

        <input
          type="tel"
          maxLength={16}
          value={form.whatsapp_number || ""}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              whatsapp_number: secureInputValue(
                "whatsappNumber",
                e.target.value
              ),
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
          value={form.gender || ""}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, gender: e.target.value }))
          }
          className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
        >
          <option value="">Select Gender</option>

          {GENDER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.gender}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default PersonalInformationSection;
