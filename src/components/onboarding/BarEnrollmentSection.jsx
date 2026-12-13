
import { InputField } from "./FormFields";

export default function BarEnrollmentSection({
  form,
  setForm,
  courts,
  languages,
  toggleLanguage,
}) {
  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <section className="space-y-6">
      <div className="border-b border-[#ece7dc] pb-2">
        <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
          3. Bar Enrollment, Tenure & Languages
            <span className="text-red-600">*</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Highest Court Level <span className="text-red-600">*</span>
          </label>

          <select
            value={form.court_type}
            onChange={(e) => updateField("court_type", e.target.value)}
            className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0f766e]"
          >
            <option value="">Select court</option>

            {courts.map((court) => (
              <option key={court.value} value={court.value}>
                {court.court}
              </option>
            ))}
          </select>
        </div>

        <InputField
          label="License Number"
          value={form.license_number}
          onChange={(e) =>
            updateField("license_number", e.target.value)
          }
          placeholder="Enter your license number"
          required
        />

        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Bar Council / Association{" "}
            {/* <span className="text-red-600">*</span> */}
          </label>

          <input
            type="text"
            value={form.bar_council}
            onChange={(e) =>
              updateField("bar_council", e.target.value)
            }
            placeholder="e.g. Punjab Bar Council / LHCBA"
            className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
          />
        </div>

        <InputField
          label="Total Experience (Years)"
          type="number"
          min="0"
          max="75"
          value={form.total_experience_years}
          onChange={(e) =>
            updateField("total_experience_years", e.target.value)
          }
          placeholder="e.g. 11"
            
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1.5">
          Chamber / Office Address{" "}
          {/* <span className="text-red-600">*</span> */}
        </label>

        <input
          type="text"
          value={form.chamber_address}
          onChange={(e) =>
            updateField("chamber_address", e.target.value)
          }
          placeholder="e.g. Chamber #42, Aiwan-e-Adl, Lahore"
          className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-semibold">
            Languages Spoken 
          </label>

          <span className="text-xs text-[#5c6b73]">
            {form.languages.length} selected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => {
            const active = form.languages.includes(lang.value);

            return (
              <button
                type="button"
                key={lang.value}
                onClick={() => toggleLanguage(lang.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  active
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
  );
}
