import { useState } from "react";
import { Link, useLocation } from "react-router";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordChecklist from "../components/auth/PasswordChecklist";
import FormField from "../components/ui/FormField";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { authErrorMessage } from "../services/authService";
import { hasErrors, validateSignup } from "../utils/validators";

function SignupPage() {
  useDocumentTitle("Sign up");
  const { signup, isConfigured } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateSignup(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setBusy(true);
    setSubmitError("");
    try {
      const user = await signup(values);
      notify(`Account created. Welcome, ${user.displayName}!`);
    } catch (error) {
      setSubmitError(authErrorMessage(error));
      setBusy(false);
    }
  }

  return (
    <AuthLayout eyebrow="JOIN JOBNET" title="Create your account" text="It's free and takes less than a minute.">
      {!isConfigured && <p className="form-error" role="alert">Authentication is not configured for this build.</p>}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField label="Full name" required error={errors.name}>
          {(props) => <input {...props} autoComplete="name" value={values.name} onChange={set("name")} placeholder="Name Surname" />}
        </FormField>
        <FormField label="Email" required error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" value={values.email} onChange={set("email")} placeholder="you@example.com" />}
        </FormField>
        <FormField label="Password" required error={errors.password}>
          {(props) => <input {...props} type="password" autoComplete="new-password" value={values.password} onChange={set("password")} />}
        </FormField>
        <PasswordChecklist password={values.password} />
        <FormField label="Confirm password" required error={errors.confirmPassword}>
          {(props) => <input {...props} type="password" autoComplete="new-password" value={values.confirmPassword} onChange={set("confirmPassword")} />}
        </FormField>

        {submitError && <p className="form-error" role="alert">{submitError}</p>}

        <button type="submit" className="button button-primary button-block" disabled={busy}>
          {busy ? "Creating account..." : "Create account →"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login" state={location.state}>Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default SignupPage;
