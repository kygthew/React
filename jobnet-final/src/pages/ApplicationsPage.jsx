import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import ApplicationCard from "../components/applications/ApplicationCard";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import StatePanel, { ErrorState, LoadingState } from "../components/ui/StatePanel";
import { useAuth } from "../hooks/useAuth";
import { useApplications } from "../hooks/useApplications";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { APPLICATION_STATUSES } from "../utils/constants";

function ApplicationsPage() {
  useDocumentTitle("My applications");
  const { user } = useAuth();
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { applications, stats, loading, error, respond, withdraw, remove, updateNote } = useApplications(user.uid);
  const [confirm, setConfirm] = useState(null);

  const status = APPLICATION_STATUSES.some((item) => item.value === searchParams.get("status")) ? searchParams.get("status") : "";

  const visible = useMemo(
    () => (status ? applications.filter((item) => item.status === status) : applications),
    [applications, status]
  );

  async function guard(action, success) {
    try {
      const result = await action();
      if (success) notify(typeof success === "function" ? success(result) : success, "success");
    } catch (actionError) {
      notify(actionError.message || "Something went wrong.", "error");
      throw actionError;
    }
  }

  const handleRespond = (application) =>
    guard(() => respond(application), (decision) => decision.note).catch(() => {});

  const handleSaveNote = (application, note) => guard(() => updateNote(application.id, note), "Note updated.");

  return (
    <div className="page">
      <header className="page-header page-header-row">
        <div>
          <span className="eyebrow">BUSINESS FEATURE</span>
          <h1 className="page-title">My applications<span className="brand-dot">.</span></h1>
          <p className="page-lead">
            Every application links a vacancy with one of your resumes. Request an employer response to move it through
            the pipeline — the chance of success depends on your match score.
          </p>
        </div>
        <Link className="button button-primary" to="/jobs">Find more jobs</Link>
      </header>

      <div className="pipeline" role="tablist" aria-label="Filter by status">
        <button type="button" role="tab" aria-selected={!status} className={`pipeline-step ${!status ? "is-active" : ""}`} onClick={() => setSearchParams({})}>
          <strong>{stats.total}</strong> All
        </button>
        {APPLICATION_STATUSES.map((item) => (
          <button
            type="button"
            role="tab"
            key={item.value}
            aria-selected={status === item.value}
            className={`pipeline-step step-${item.value} ${status === item.value ? "is-active" : ""}`}
            onClick={() => setSearchParams({ status: item.value })}
          >
            <strong>{stats[item.value]}</strong> {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState title="Loading your applications..." />
      ) : error ? (
        <ErrorState error={error} />
      ) : applications.length === 0 ? (
        <StatePanel title="No applications yet" text="Open any vacancy, choose a resume and press “Apply now”.">
          <Link className="button button-primary" to="/jobs">Browse jobs</Link>
          <Link className="button button-ghost" to="/resumes">My resumes</Link>
        </StatePanel>
      ) : visible.length === 0 ? (
        <StatePanel title="Nothing here" text="No applications with this status.">
          <button type="button" className="button button-ghost" onClick={() => setSearchParams({})}>Show all</button>
        </StatePanel>
      ) : (
        <div className="application-list">
          {visible.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onRespond={handleRespond}
              onSaveNote={handleSaveNote}
              onWithdraw={(item) => setConfirm({ type: "withdraw", item })}
              onDelete={(item) => setConfirm({ type: "delete", item })}
            />
          ))}
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.type === "withdraw" ? "Withdraw this application?" : "Delete this application?"}
          text={
            confirm.type === "withdraw"
              ? `Your application to ${confirm.item.job.company} will be closed. You can apply again later.`
              : `The application to ${confirm.item.job.company} and its history will be removed permanently.`
          }
          confirmLabel={confirm.type === "withdraw" ? "Withdraw" : "Delete"}
          onConfirm={() =>
            confirm.type === "withdraw"
              ? guard(() => withdraw(confirm.item), "Application withdrawn.")
              : guard(() => remove(confirm.item), "Application deleted.")
          }
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

export default ApplicationsPage;
