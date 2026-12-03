const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function passwordRules(password) {
  return [
    { id: "length", label: "At least 8 characters", ok: password.length >= 8 },
    { id: "number", label: "At least one number", ok: /\d/.test(password) },
    { id: "special", label: "At least one special character", ok: /[^A-Za-z0-9\s]/.test(password) },
  ];
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email, e.g. name@mail.com.";
  if (!password) errors.password = "Password is required.";
  return errors;
}

export function validateSignup({ name, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password });
  if (!name.trim()) errors.name = "Name is required.";
  else if (name.trim().length < 2) errors.name = "Name must have at least 2 characters.";
  if (password && passwordRules(password).some((rule) => !rule.ok)) {
    errors.password = "Password must have 8+ characters, a number and a special character.";
  }
  if (!confirmPassword) errors.confirmPassword = "Please repeat the password.";
  else if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export function validateResume(values) {
  const errors = {};
  const salary = Number(values.expectedSalary);
  if (values.title.trim().length < 3) errors.title = "Title must have at least 3 characters.";
  if (values.title.trim().length > 60) errors.title = "Title must be 60 characters or less.";
  if (values.fullName.trim().length < 2) errors.fullName = "Enter your full name.";
  if (!values.category) errors.category = "Choose a field.";
  if (!values.level) errors.level = "Choose your level.";
  if (!values.workMode) errors.workMode = "Choose a work mode.";
  if (values.expectedSalary !== "" && (!Number.isFinite(salary) || salary < 0 || salary > 50000)) {
    errors.expectedSalary = "Salary must be a number between 0 and 50 000.";
  }
  if (values.skills.length === 0) errors.skills = "Add at least one skill.";
  if (values.skills.length > 15) errors.skills = "Use 15 skills or fewer.";
  if (values.summary.trim().length > 500) errors.summary = "Summary must be 500 characters or less.";
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
