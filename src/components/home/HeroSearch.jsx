import { Search, MapPin, Scale } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import judicialCities from "../../../public/jsonData/JudicialCities.json";
import practiceAreas from "../../../public/jsonData/PracticeAreas.json";
import {
  setSelectedCity,
  setSelectedPractice,
} from "../../features/directory/directorySlice";
import { setFilter } from "../../features/lawyers/lawyersSlice";

export default function HeroSearch() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedCity, selectedPractice } = useSelector(
    (state) => state.directory
  );

  function handleCityChange(value) {
    dispatch(setSelectedCity(value));
    dispatch(setFilter({ key: "city", value }));
  }

  function handlePracticeChange(value) {
    dispatch(setSelectedPractice(value));
    dispatch(setFilter({ key: "category", value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    // Ensure lawyers slice filters match HeroSearch selections before navigating
    dispatch(setFilter({ key: "city", value: selectedCity || "" }));
    dispatch(setFilter({ key: "category", value: selectedPractice || "" }));

    navigate("/lawyers-directory"); // <-- Update to your exact lawyers directory route path
  }

  return (
    <div className="max-w-7xl mx-auto px-5">
      <div className="mt-6 mb-1 flex items-center justify-center gap-2">
        <Search size={20} className="text-teal" />
        <span className="text-2xl font-extrabold font-display uppercase tracking-wider text-teal">
          Find a Lawyer
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-2 grid gap-3 rounded-2xl bg-white p-3 shadow-soft md:grid-cols-3 md:p-4"
      >
        <label className="flex min-w-0 items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-3 md:border-l md:border-t-0">
          <MapPin className="shrink-0 text-teal" size={20} />

          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold tracking-wider text-slate-400">
              Choose a City
            </span>

            <select
              value={selectedCity}
              onChange={(e) => handleCityChange(e.target.value)}
              className="mt-1 w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none cursor-pointer"
            >
              <option value="">Any city</option>

              {judicialCities.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.city}
                </option>
              ))}
            </select>
          </span>
        </label>

        <label className="flex min-w-0 items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-3 md:border-l md:border-t-0">
          <Scale className="shrink-0 text-teal" size={20} />

          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold tracking-wider text-slate-400">
              Practice Area
            </span>

            <select
              value={selectedPractice}
              onChange={(e) => handlePracticeChange(e.target.value)}
              className="mt-1 w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none cursor-pointer"
            >
              <option value="">All practice areas</option>

              {practiceAreas.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.category || item.name}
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
  );
}