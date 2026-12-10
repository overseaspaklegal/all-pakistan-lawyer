import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilter, resetFilters } from '../../features/lawyers/lawyersSlice';
import CITIES from '../../../public/jsonData/JudicialCities.json';
import CATEGORIES from '../../../public/jsonData/PracticeAreas.json';
import COURTS from '../../../public/jsonData/Courts.json';
import GENDERS from '../../../public/jsonData/Genders.json';

const LawyerFilters = () => {
  const dispatch = useDispatch();
  const { filters } = useSelector((state) => state.lawyers);

  const handleChange = (key, value) => {
    dispatch(setFilter({ key, value }));
  };

  const hasActiveFilters = Object.values(filters).some((val) => val !== '');

  return (
    <aside className="bg-white border border-ink/10 rounded-xl p-5 shadow-soft space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-ink/10 pb-3">
        <h3 className="font-display text-lg font-bold text-ink">Filter Lawyers</h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="text-xs font-semibold text-teal hover:text-ink underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Search by Name */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink/70 mb-2">
          Search Advocate
        </label>
        <input
          type="text"
          value={filters.search}
          onChange={(e) => handleChange('search', e.target.value)}
          placeholder="e.g. Advocate Ayesha..."
          className="w-full px-3 py-2 text-sm text-ink bg-paper/60 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
        />
      </div>

      {/* Filter by City */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink/70 mb-2">
          City
        </label>
        <select
          value={filters.city}
          onChange={(e) => handleChange('city', e.target.value)}
          className="w-full px-3 py-2 text-sm text-ink bg-paper/60 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
        >
          <option value="">All Cities</option>
          {CITIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.city}
            </option>
          ))}
        </select>
      </div>

      {/* Filter by Category */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink/70 mb-2">
          Practice Category
        </label>
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
          className="w-full px-3 py-2 text-sm text-ink bg-paper/60 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.category || item.name}
            </option>
          ))}
        </select>
      </div>

      {/* Filter by Court */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink/70 mb-2">
          Court Practice
        </label>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
            <input
              type="radio"
              name="court"
              checked={filters.court === ''}
              onChange={() => handleChange('court', '')}
              className="accent-teal"
            />
            <span>All Courts</span>
          </label>
          {COURTS.map((item) => (
            <label
              key={item.value}
              className="flex items-center gap-2.5 text-sm text-ink cursor-pointer"
            >
              <input
                type="radio"
                name="court"
                checked={filters.court === item.value}
                onChange={() => handleChange('court', item.value)}
                className="accent-teal"
              />
              <span>{item.court}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Filter by Gender */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink/70 mb-2">
          Gender
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleChange('gender', '')}
            className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              filters.gender === ''
                ? 'bg-teal text-white border-teal'
                : 'bg-paper text-ink border-ink/15 hover:border-teal/50'
            }`}
          >
            All
          </button>
          {GENDERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => handleChange('gender', item.value)}
              className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                filters.gender === item.value
                  ? 'bg-teal text-white border-teal'
                  : 'bg-paper text-ink border-ink/15 hover:border-teal/50'
              }`}
            >
              {item.gender}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default LawyerFilters;