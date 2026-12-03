function AuthLayout({ eyebrow, title, text, children }) {
  return (
    <div className="page auth-page">
      <aside className="auth-aside">
        <span className="brand-icon" aria-hidden="true">✳</span>
        <h2>Your next chapter starts here.</h2>
        <ul>
          <li>Save vacancies and keep notes on them</li>
          <li>Create resumes for different roles</li>
          <li>Apply and track every application</li>
          <li>Your data stays in your account on every device</li>
        </ul>
      </aside>
      <section className="auth-card">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {text && <p className="muted">{text}</p>}
        {children}
      </section>
    </div>
  );
}

export default AuthLayout;
