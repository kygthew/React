import { useCallback, useEffect, useState } from "react";
import { createResume, deleteResume, subscribeToResumes, updateResume } from "../services/resumesService";

export function useResumes(uid) {
  const [state, setState] = useState({ uid: null, resumes: [], loading: true, error: null });

  useEffect(() => {
    if (!uid) return undefined;
    setState({ uid, resumes: [], loading: true, error: null });
    try {
      return subscribeToResumes(
        uid,
        (resumes) => setState({ uid, resumes, loading: false, error: null }),
        (error) => setState({ uid, resumes: [], loading: false, error })
      );
    } catch (error) {
      setState({ uid, resumes: [], loading: false, error });
      return undefined;
    }
  }, [uid]);

  const create = useCallback((values) => createResume(uid, values), [uid]);
  const update = useCallback((id, values) => updateResume(uid, id, values), [uid]);
  const remove = useCallback((id) => deleteResume(uid, id), [uid]);

  const ready = state.uid === uid;

  return {
    resumes: ready ? state.resumes : [],
    loading: Boolean(uid) && (!ready || state.loading),
    error: ready ? state.error : null,
    create,
    update,
    remove,
  };
}
