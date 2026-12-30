import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, hasNext, hasPrev } = pagination;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let current = start; current <= end; current += 1) pages.push(current);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="page-btn" disabled={!hasPrev} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
        <ChevronLeft size={16} /> Prev
      </button>
      {start > 1 && <button type="button" className="page-btn" onClick={() => onPageChange(1)}>1</button>}
      {start > 2 && <span className="page-ellipsis">...</span>}
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          className={`page-btn ${number === page ? "active" : ""}`}
          onClick={() => onPageChange(number)}
          aria-current={number === page ? "page" : undefined}
        >
          {number}
        </button>
      ))}
      {end < totalPages - 1 && <span className="page-ellipsis">...</span>}
      {end < totalPages && <button type="button" className="page-btn" onClick={() => onPageChange(totalPages)}>{totalPages}</button>}
      <button type="button" className="page-btn" disabled={!hasNext} onClick={() => onPageChange(page + 1)} aria-label="Next page">
        Next <ChevronRight size={16} />
      </button>
    </nav>
  );
}
