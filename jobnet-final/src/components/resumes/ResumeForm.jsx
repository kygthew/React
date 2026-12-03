import { useState } from "react";
import FormField from "../ui/FormField";
import SkillsInput from "./SkillsInput";
import { CATEGORIES, LEVELS, WORK_MODES } from "../../utils/constants";
import { hasErrors, validateResume } from "../../utils/validators";

const EMPTY = {
  title: "",
  fullName: "",
  category: "",
  level: "",
  workMode: "any",
  expectedSalary: "",
  skills: [],
  summary: "",
};

function ResumeForm({ initial, defaultName = "", suggestions, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    initial
      ? { ...EMPTY, ...initial, expectedSalary: initial.expectedSalary ? String(initial.expectedSalary) : "" }
      : { ...EMPTY, fullName: defaultName }
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  function set(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateResume(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setBusy(true);
    setSubmitError("");
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitError(error.message || "Could not save the resume.");
      setBusy(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <FormField label="Resume title" required error={errors.title} hint="For example: Frontend internship resume">
        {(props) => <input {...props} value={values.title} onChange={(e) => set("title", e.target.value)} maxLength={60} />}
      </FormField>

      <FormField label="Full name" required error={errors.fullName}>
        {(props) => <input {...props} value={values.fullName} onChange={(e) => set("fullName", e.target.value)} autoComplete="name" />}
      </FormField>

      <FormField label="Field" required error={errors.category}>
        {(props) => (
          <select {...props} value={values.category} onChange={(e) => set("category", e.target.value)}>
            <option value="">Choose a field</option>
            {CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        )}
      </FormField>

      <FormField label="Level" required error={errors.level}>
        {(props) => (
          <select {...props} value={values.level} onChange={(e) => set("level", e.target.value)}>
            <option value="">Choose a level</option>
            {LEVELS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        )}
      </FormField>

      <FormField label="Preferred work mode" required error={errors.workMode}>
        {(props) => (
          <select {...props} value={values.workMode} onChange={(e) => set("workMode", e.target.value)}>
            <option value="any">Any</option>
            {WORK_MODES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        )}
      </FormField>

      <FormField label="Expected salary (USD / month)" error={errors.expectedSalary}>
        {(props) => (
          <input {...props} type="number" min="0" step="50" inputMode="numeric" value={values.expectedSalary} onChange={(e) => set("expectedSalary", e.target.value)} placeholder="e.g. 1200" />
        )}
      </FormField>

      <FormField label="Skills" required error={errors.skills} className="span-2" hint="Skills are compared with job requirements to calculate your match score.">
        {(props) => <SkillsInput {...props} value={values.skills} onChange={(skills) => set("skills", skills)} suggestions={suggestions} />}
      </FormField>

      <FormField label="Short summary" error={errors.summary} className="span-2" hint={`${values.summary.length}/500`}>
        {(props) => <textarea {...props} rows={4} value={values.summary} onChange={(e) => set("summary", e.target.value)} maxLength={500} />}
      </FormField>

      {submitError && <p className="form-error span-2" role="alert">{submitError}</p>}

      <div className="modal-actions span-2">
        <button type="button" className="button button-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? "Saving..." : initial ? "Save changes" : "Create resume"}
        </button>
      </div>
    </form>
  );
}

export default ResumeForm;
