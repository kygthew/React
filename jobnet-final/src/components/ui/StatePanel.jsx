import Spinner from "./Spinner";

function StatePanel({ variant = "empty", icon, title, text, children }) {
  const symbol = icon ?? (variant === "error" ? "!" : variant === "offline" ? "⌁" : "✳");

  return (
    <div className={`state-panel state-${variant}`} role={variant === "error" ? "alert" : undefined}>
      {variant === "loading" ? <Spinner size="lg" /> : <span className="state-icon" aria-hidden="true">{symbol}</span>}
      {title && <h3>{title}</h3>}
      {text && <p>{text}</p>}
      {children && <div className="state-actions">{children}</div>}
    </div>
  );
}

export function LoadingState({ title = "Loading...", text }) {
  return <StatePanel variant="loading" title={title} text={text} />;
}

export function ErrorState({ title = "Something went wrong", error, onRetry, children }) {
  const message = error?.status === 404 ? error.message : error?.message || "Please try again.";
  return (
    <StatePanel variant="error" title={title} text={message}>
      {onRetry && (
        <button type="button" className="button button-primary" onClick={onRetry}>
          Try again
        </button>
      )}
      {children}
    </StatePanel>
  );
}

export default StatePanel;
