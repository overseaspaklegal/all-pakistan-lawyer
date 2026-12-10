import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLawyers,setPage } from '../features/lawyers/lawyersSlice';
import LawyerFilters from '../components/lawyers/LawyerFilter';
import LawyerCard from '../components/lawyers/LawyerCard';
import Pagination from '../components/Pagination';

const LawyersDirectoryPage = () => {
  const dispatch = useDispatch();
  const listTopRef = useRef(null);

  const { list, totalCount, page, pageSize, loading, error, filters } = useSelector(
    (state) => state.lawyers
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchLawyers({ filters, page, pageSize }));
    }, 250);

    return () => clearTimeout(timer);
  }, [dispatch, filters, page, pageSize]);

  const handlePageChange = (nextPage) => {
    dispatch(setPage(nextPage));
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);

  const headingTitle = `${filters.category || 'Verified'} Lawyers${
    filters.city ? ` in ${filters.city}` : ' in Pakistan'
  }`;

  return (
    <div className="min-h-screen bg-paper py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div ref={listTopRef} className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Filters */}
        <div className="lg:col-span-3">
          <div className="sticky top-6">
            <LawyerFilters />
          </div>
        </div>

        {/* Main Content: Header Box + Lawyers List + Pagination */}
        <div className="lg:col-span-9 space-y-5">
          
          {/* Top Summary Header Card */}
          <div className="bg-white border border-ink/10 rounded-xl p-6 shadow-soft">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {headingTitle}
            </h1>
            <p className="text-sm text-ink/75 mt-2">
              Showing{' '}
              <span className="font-semibold text-ink">
                {totalCount === 0 ? 0 : `${startItem}–${endItem}`}
              </span>{' '}
              of <span className="font-semibold text-ink">{totalCount}</span> verified{' '}
              {filters.category || ''} Lawyers
              {filters.city ? ` in ${filters.city}` : ''}
            </p>
            <div className="mt-3 text-sm font-bold text-teal flex items-center gap-1.5">
              <span>▸</span>
              <span>
                View {list.length} {filters.category || ''} Lawyers
                {filters.city ? ` in ${filters.city}` : ''}
              </span>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              Failed to load lawyers: {error}
            </div>
          )}

          {/* Loading Skeleton */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-ink/10 rounded-xl p-5 h-52 animate-pulse flex gap-6 shadow-soft"
                >
                  <div className="w-44 h-full bg-paper rounded-lg" />
                  <div className="flex-1 space-y-3 py-2">
                    <div className="h-6 bg-paper rounded w-1/2" />
                    <div className="h-4 bg-paper rounded w-1/3" />
                    <div className="h-4 bg-paper rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : list.length === 0 ? (
            /* Empty State */
            <div className="bg-white border border-ink/10 rounded-xl p-12 text-center shadow-soft">
              <p className="text-ink/75 font-medium">
                No lawyers found matching your selected filters.
              </p>
            </div>
          ) : (
            /* Lawyers List + Bottom Pagination */
            <>
              <div className="space-y-4">
                {list.map((lawyer) => (
                  <LawyerCard key={lawyer.id} lawyer={lawyer} />
                ))}
              </div>

              <Pagination
                currentPage={page}
                pageSize={pageSize}
                totalCount={totalCount}
                onPageChange={handlePageChange}
                disabled={loading}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LawyersDirectoryPage;