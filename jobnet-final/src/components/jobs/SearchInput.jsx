import { useEffect, useRef, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce";

function SearchInput({ value, onSearch, delay = 450, placeholder = "Job title, company, skill or city..." }) {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text, delay);
  const lastSent = useRef(value);

  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    const next = debounced.trim();
    if (next !== lastSent.current) {
      lastSent.current = next;
      onSearch(next);
    }
  }, [debounced, onSearch]);

  const pending = text.trim() !== debounced.trim();

  return (
    <div className="search-box">
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label="Search jobs"
        maxLength={80}
      />
      {pending ? <span className="search-pending">typing…</span> : text && (
        <button type="button" className="search-clear" onClick={() => setText("")} aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  );
}

export default SearchInput;
