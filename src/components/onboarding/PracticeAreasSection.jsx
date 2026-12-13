
export default function PracticeAreasSection({
  form,
  cities,
  categories,
  maxCities,
  maxCategories,
  handleAddSelectItem,
  handleRemoveSelectItem,
}) {
  return (
    <section className="space-y-6">
      <div className="border-b border-[#ece7dc] pb-2">
        <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
          2. Practice Cities & Legal Categories
            <span className="text-red-600">*</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Practice Cities */}
        <div className="p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold text-[#142129]">
                Practice Cities <span className="text-red-600">*</span>
              </label>

              <span className="text-xs font-semibold text-[#0f766e]">
                {form.cities.length} / {maxCities} selected
              </span>
            </div>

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
            disabled={form.cities.length >= maxCities}
            onChange={(e) =>
              handleAddSelectItem("cities", e.target.value, maxCities)
            }
            className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white disabled:bg-gray-100 focus:outline-none focus:border-[#0f766e]"
          >
            <option value="">
              {form.cities.length >= maxCities
                ? "Maximum 3 cities selected"
                : "+ Select a city to add..."}
            </option>

            {cities
              .filter((city) => !form.cities.includes(city.value))
              .map((city) => (
                <option key={city.value} value={city.value}>
                  {city.city}
                </option>
              ))}
          </select>
        </div>

        {/* Practice Categories */}
        <div className="p-4 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold text-[#142129]">
                Practice Categories{" "}
                <span className="text-red-600">*</span>
              </label>

              <span className="text-xs font-semibold text-[#9a6b00]">
                {form.categories.length} / {maxCategories} selected
              </span>
            </div>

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
            disabled={form.categories.length >= maxCategories}
            onChange={(e) =>
              handleAddSelectItem(
                "categories",
                e.target.value,
                maxCategories
              )
            }
            className="w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm bg-white disabled:bg-gray-100 focus:outline-none focus:border-[#b47b00]"
          >
            <option value="">
              {form.categories.length >= maxCategories
                ? "Maximum 5 categories selected"
                : "+ Select a legal category to add..."}
            </option>

            {categories
              .filter((cat) => !form.categories.includes(cat.value))
              .map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.category}
                </option>
              ))}
          </select>
        </div>
      </div>
    </section>
  );
}
