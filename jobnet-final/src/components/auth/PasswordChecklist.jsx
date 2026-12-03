import { passwordRules } from "../../utils/validators";

function PasswordChecklist({ password }) {
  return (
    <ul className="password-rules" aria-label="Password requirements">
      {passwordRules(password).map((rule) => (
        <li key={rule.id} className={rule.ok ? "rule-ok" : ""}>
          <span aria-hidden="true">{rule.ok ? "✓" : "○"}</span> {rule.label}
        </li>
      ))}
    </ul>
  );
}

export default PasswordChecklist;
