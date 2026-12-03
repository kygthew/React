import { useCallback, useEffect, useMemo, useState } from "react";
import {
  applyToJob,
  deleteApplication,
  requestEmployerResponse,
  subscribeToApplications,
  updateApplicationNote,
  withdrawApplication,
} from "../services/applicationsService";

export function useApplications(uid) {
  const [state, setState] = useState({ uid: null, applications: [], loading: true, error: null });

  useEffect(() => {
    if (!uid) return undefined;
    setState({ uid, applications: [], loading: true, error: null });
    try {
      return subscribeToApplications(
        uid,
        (applications) => setState({ uid, applications, loading: false, error: null }),
        (error) => setState({ uid, applications: [], loading: false, error })
      );
    } catch (error) {
      setState({ uid, applications: [], loading: false, error });
      return undefined;
    }
  }, [uid]);

  const ready = state.uid === uid;
  const applications = useMemo(() => (ready ? state.applications : []), [ready, state.applications]);

  const stats = useMemo(() => {
    const count = (status) => applications.filter((item) => item.status === status).length;
    const decided = count("offer") + count("rejected");
    return {
      total: applications.length,
      active: count("applied") + count("interview"),
      applied: count("applied"),
      interview: count("interview"),
      offer: count("offer"),
      rejected: count("rejected"),
      withdrawn: count("withdrawn"),
      avgMatch: applications.length
        ? Math.round(applications.reduce((sum, item) => sum + item.matchScore, 0) / applications.length)
        : 0,
      successRate: decided ? Math.round((count("offer") / decided) * 100) : 0,
    };
  }, [applications]);

  const findByJob = useCallback(
    (jobId) => applications.find((item) => item.jobId === jobId && item.status !== "withdrawn") ?? null,
    [applications]
  );

  const apply = useCallback((job, resume, note) => applyToJob(uid, job, resume, note), [uid]);
  const respond = useCallback((application) => requestEmployerResponse(uid, application), [uid]);
  const withdraw = useCallback((application) => withdrawApplication(uid, application), [uid]);
  const remove = useCallback((application) => deleteApplication(uid, application), [uid]);
  const updateNote = useCallback((id, note) => updateApplicationNote(uid, id, note), [uid]);

  return {
    applications,
    stats,
    loading: Boolean(uid) && (!ready || state.loading),
    error: ready ? state.error : null,
    findByJob,
    apply,
    respond,
    withdraw,
    remove,
    updateNote,
  };
}
