
import { Search, MapPin, Scale } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import judicialCities from '../../../public/jsonData/JudicialCities.json'
import practiceAreas from '../../../public/jsonData/PracticeAreas.json'
import {
  setSearchTerm,
  setSelectedCity,
  setSelectedPractice,
} from "../../features/directory/directorySlice";

export default function HeroSearch() {
  const dispatch = useDispatch();

  const { selectedCity, selectedPractice } = useSelector(
    (state) => state.directory
  );

  function handleSubmit(event) {
    event.preventDefault();

    document.getElementById("directory-preview")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-5">
        <div className="mt-6 mb-1 flex items-center justify-center gap-2">
          <Search size={20} className="text-teal" />
          <span className="text-2xl font-extrabold font-display uppercase tracking-wider text-teal">
            Find a Lawyer
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-2 grid gap-3 rounded-2xl bg-white p-3 shadow-soft md:grid-cols-3 md:p-4 "
        >
          <label className="flex min-w-0 items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-3 md:border-l md:border-t-0">
            <MapPin className="shrink-0 text-teal" size={20} />

            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold tracking-wider text-slate-400">
                Choose a City
              </span>

              <select
                value={selectedCity}
                onChange={(e) => dispatch(setSelectedCity(e.target.value))}
                className="mt-1 w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none cursor-pointer"
              >
                <option value="">Any city</option>

                {judicialCities.map((city) => (
                  <option key={city.value} value={city.value}>
                    {city.label}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="flex min-w-0 items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-3 md:border-l md:border-t-0">
            <Scale className="shrink-0 text-teal" size={20} />

            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold  tracking-wider text-slate-400">
                Practice Area
              </span>

              <select
                value={selectedPractice}
                onChange={(e) => dispatch(setSelectedPractice(e.target.value))}
                className="mt-1 w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none cursor-pointer"
              >
                <option value="">All practice areas</option>

                {practiceAreas.map((area) => (
                  <option key={area.value} value={area.value}>
                    {area.label}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-5 py-2 text-sm font-bold text-white transition hover:bg-[#106a66] cursor-pointer"
          >
            Search <Search size={16} />
          </button>
        </form>
      </div>
    </>
  );
}
