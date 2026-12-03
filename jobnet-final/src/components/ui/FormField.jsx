import { useId } from "react";

function FormField({ label, error, hint, required, children, className = "" }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`form-field ${error ? "has-error" : ""} ${className}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error ? (
        <span id={`${id}-error`} className="field-error">{error}</span>
      ) : (
        hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>
      )}
    </div>
  );
}

export default FormField;
