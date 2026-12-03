import { useFavorites } from "../../hooks/useFavorites";

function FavoriteButton({ job, variant = "icon" }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(job.id);

  if (variant === "button") {
    return (
      <button type="button" className={`button button-ghost ${saved ? "is-saved" : ""}`} onClick={() => toggleFavorite(job)} aria-pressed={saved}>
        {saved ? "♥ Saved" : "♡ Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`save-button ${saved ? "is-saved" : ""}`}
      onClick={() => toggleFavorite(job)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
      title={saved ? "Remove from saved" : "Save job"}
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}

export default FavoriteButton;
