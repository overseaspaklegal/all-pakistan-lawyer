import React from 'react';

const getPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages = [1];
  const leftSibling = Math.max(currentPage - 1, 2);
  const rightSibling = Math.min(currentPage + 1, totalPages - 1);

  if (leftSibling > 2) {
    pages.push('left-ellipsis');
  }

  for (let i = leftSibling; i <= rightSibling; i++) {
    pages.push(i);
  }

  if (rightSibling < totalPages - 1) {
    pages.push('right-ellipsis');
  }

  pages.push(totalPages);
  return pages;
};

const Pagination = ({
  currentPage,
  pageSize,
  totalCount,
  onPageChange,
  disabled = false,
}) => {
  const totalPages = Math.ceil(totalCount / pageSize);

  if (totalCount === 0 || totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);
  const pageItems = getPageNumbers(currentPage, totalPages);

  const handleSelect = (pageNumber) => {
    if (disabled || pageNumber === currentPage || pageNumber < 1 || pageNumber > totalPages) {
      return;
    }
    onPageChange(pageNumber);
  };

  return (
    <nav
      aria-label="Lawyers pagination"
      className="bg-white border border-ink/10 rounded-xl px-5 py-4 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      {/* Numeric Range Summary */}
      <p className="text-xs sm:text-sm text-ink/75">
        Showing <span className="font-bold text-ink">{startItem}</span>–
        <span className="font-bold text-ink">{endItem}</span> of{' '}
        <span className="font-bold text-ink">{totalCount}</span> lawyers
      </p>

      {/* Page Controls */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          onClick={() => handleSelect(currentPage - 1)}
          disabled={disabled || currentPage === 1}
          className="px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border border-ink/15 text-ink bg-paper/60 hover:border-teal hover:text-teal disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          ← Prev
        </button>

        {pageItems.map((item, idx) => {
          if (typeof item === 'string') {
            return (
              <span
                key={`${item}-${idx}`}
                className="px-2 py-1.5 text-xs sm:text-sm font-semibold text-ink/50 select-none"
              >
                …
              </span>
            );
          }

          const isActive = item === currentPage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => handleSelect(item)}
              disabled={disabled}
              aria-current={isActive ? 'page' : undefined}
              className={`min-w-9 h-9 px-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-all ${
                isActive
                  ? 'bg-teal text-white border-teal shadow-sm'
                  : 'bg-white text-ink border-ink/15 hover:border-teal hover:text-teal'
              } disabled:pointer-events-none`}
            >
              {item}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handleSelect(currentPage + 1)}
          disabled={disabled || currentPage === totalPages}
          className="px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border border-ink/15 text-ink bg-paper/60 hover:border-teal hover:text-teal disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          Next →
        </button>
      </div>
    </nav>
  );
};

export default Pagination;