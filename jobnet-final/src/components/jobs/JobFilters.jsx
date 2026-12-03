import { CATEGORIES, JOB_TYPES, LEVELS, POSTED_WITHIN, WORK_MODES } from "../../utils/constants";

const SALARY_OPTIONS = [500, 1000, 2000, 3000, 5000];

function Select({ label, value, onChange, options, allLabel }) {
  const id = `filter-${label.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div className="filter-group">
      <label className="filter-label" htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}

function JobFilters({ query, countries, onChange, onReset, activeCount }) {
  return (
    <section className="filters" aria-label="Filters">
      <div className="filters-head">
        <h2>Filters {activeCount > 0 && <span className="count-badge">{activeCount}</span>}</h2>
        <button type="button" className="link-button" onClick={onReset} disabled={activeCount === 0 && !query.q}>
          Reset all
        </button>
      </div>

      <Select label="Category" value={query.category} onChange={(value) => onChange({ category: value })} options={CATEGORIES} allLabel="All categories" />
      <Select label="Job type" value={query.type} onChange={(value) => onChange({ type: value })} options={JOB_TYPES} allLabel="Any type" />
      <Select label="Level" value={query.level} onChange={(value) => onChange({ level: value })} options={LEVELS} allLabel="Any level" />

      <fieldset className="filter-group">
        <legend className="filter-label">Work mode</legend>
        <div className="chip-group">
          {[{ value: "", label: "Any" }, ...WORK_MODES].map((mode) => (
            <button
              type="button"
              key={mode.value || "any"}
              className={`chip ${query.workMode === mode.value ? "chip-active" : ""}`}
              aria-pressed={query.workMode === mode.value}
              onClick={() => onChange({ workMode: mode.value })}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </fieldset>

      <Select
        label="Country"
        value={query.country}
        onChange={(value) => onChange({ country: value })}
        options={countries.map((country) => ({ value: country, label: country }))}
        allLabel="Any country"
      />
      <Select
        label="Minimum salary"
        value={query.salaryMin}
        onChange={(value) => onChange({ salaryMin: value })}
        options={SALARY_OPTIONS.map((value) => ({ value: String(value), label: `$${value.toLocaleString("en-US")}+ / month` }))}
        allLabel="Any salary"
      />
      <Select label="Posted" value={query.postedWithin} onChange={(value) => onChange({ postedWithin: value })} options={POSTED_WITHIN} allLabel="Any time" />
    </section>
  );
}

export default JobFilters;
