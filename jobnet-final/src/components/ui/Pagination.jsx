function pageList(page, total) {
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((item) => item >= 1 && item <= total).sort((a, b) => a - b);
  return sorted.flatMap((item, index) => (index > 0 && item - sorted[index - 1] > 1 ? ["gap", item] : [item]));
}

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" className="page-button" disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
        ←
      </button>
      {pageList(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="page-gap">…</span>
        ) : (
          <button
            type="button"
            key={item}
            className={`page-button ${item === page ? "page-current" : ""}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPageChange(item)}
          >
            {item}
          </button>
        )
      )}
      <button type="button" className="page-button" disabled={page === totalPages} onClick={() => onPageChange(page + 1)} aria-label="Next page">
        →
      </button>
    </nav>
  );
}

export default Pagination;
