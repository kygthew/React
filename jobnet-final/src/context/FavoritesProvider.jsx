import { useCallback, useEffect, useMemo, useState } from "react";
import { FavoritesContext } from "./contexts";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  addFavorite,
  loadGuestFavorites,
  mergeGuestFavorites,
  removeFavorite,
  saveGuestFavorites,
  subscribeToFavorites,
  toFavorite,
  updateFavoriteNote,
} from "../services/favoritesService";

function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const uid = user?.uid ?? null;

  const [guestFavorites, setGuestFavorites] = useState(loadGuestFavorites);
  const [remote, setRemote] = useState({ uid: null, items: [], loading: false, error: null });

  useEffect(() => {
    if (!uid) return undefined;

    setRemote({ uid, items: [], loading: true, error: null });

    const pending = loadGuestFavorites();
    if (pending.length) {
      mergeGuestFavorites(uid, pending)
        .then((count) => {
          setGuestFavorites([]);
          notify(`${count} saved job${count === 1 ? "" : "s"} moved to your account.`);
        })
        .catch(() => notify("Could not move your guest favorites.", "error"));
    }

    return subscribeToFavorites(
      uid,
      (items) => setRemote({ uid, items, loading: false, error: null }),
      (error) => setRemote({ uid, items: [], loading: false, error })
    );
  }, [uid, notify]);

  const favorites = useMemo(() => {
    if (!uid) return guestFavorites;
    return remote.uid === uid ? remote.items : [];
  }, [uid, guestFavorites, remote]);

  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.jobId)), [favorites]);

  const isFavorite = useCallback((jobId) => favoriteIds.has(jobId), [favoriteIds]);

  const updateGuest = useCallback((updater) => {
    setGuestFavorites((current) => {
      const next = updater(current);
      saveGuestFavorites(next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    async (job) => {
      const exists = favoriteIds.has(job.id);
      try {
        if (!uid) {
          updateGuest((current) =>
            exists ? current.filter((item) => item.jobId !== job.id) : [toFavorite(job), ...current]
          );
        } else if (exists) {
          await removeFavorite(uid, job.id);
        } else {
          await addFavorite(uid, job);
        }
        notify(exists ? "Removed from saved jobs." : "Saved to your favorites.");
      } catch {
        notify("Could not update favorites. Please try again.", "error");
      }
    },
    [uid, favoriteIds, updateGuest, notify]
  );

  const updateNote = useCallback(
    async (jobId, note) => {
      try {
        if (!uid) {
          updateGuest((current) => current.map((item) => (item.jobId === jobId ? { ...item, note: note.trim() } : item)));
        } else {
          await updateFavoriteNote(uid, jobId, note);
        }
        notify("Note saved.");
      } catch {
        notify("Could not save the note.", "error");
      }
    },
    [uid, updateGuest, notify]
  );

  const remove = useCallback(
    async (jobId) => {
      try {
        if (!uid) updateGuest((current) => current.filter((item) => item.jobId !== jobId));
        else await removeFavorite(uid, jobId);
        notify("Removed from saved jobs.");
      } catch {
        notify("Could not remove the job.", "error");
      }
    },
    [uid, updateGuest, notify]
  );

  const value = useMemo(
    () => ({
      favorites,
      isGuest: !uid,
      loading: Boolean(uid) && (remote.uid !== uid || remote.loading),
      error: uid ? remote.error : null,
      isFavorite,
      toggleFavorite,
      updateNote,
      remove,
    }),
    [favorites, uid, remote, isFavorite, toggleFavorite, updateNote, remove]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export default FavoritesProvider;
