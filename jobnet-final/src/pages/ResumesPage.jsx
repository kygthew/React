import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import ResumeCard from "../components/resumes/ResumeCard";
import ResumeForm from "../components/resumes/ResumeForm";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import StatePanel, { ErrorState, LoadingState } from "../components/ui/StatePanel";
import { useAuth } from "../hooks/useAuth";
import { useResumes } from "../hooks/useResumes";
import { useApplications } from "../hooks/useApplications";
import { useJobFacets } from "../hooks/useJobsApi";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

function ResumesPage() {
  useDocumentTitle("My resumes");
  const { user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resumes, loading, error, create, update, remove } = useResumes(user.uid);
  const { applications } = useApplications(user.uid);
  const facets = useJobFacets();

  const [editing, setEditing] = useState(searchParams.get("new") === "1" ? "new" : null);
  const [deleting, setDeleting] = useState(null);
  const returnTo = searchParams.get("returnTo");

  function closeForm() {
    setEditing(null);
    if (searchParams.has("new")) setSearchParams({}, { replace: true });
  }

  async function handleSubmit(values) {
    const result = editing === "new" ? await create(values) : await update(editing.id, values);
    notify(
      result.queued
        ? "Saved offline. It will sync when you're back online."
        : editing === "new" ? "Resume created." : "Resume updated."
    );
    const goBack = editing === "new" && returnTo?.startsWith("/jobs/");
    closeForm();
    if (goBack) navigate(returnTo);
  }

  async function handleDelete() {
    try {
      await remove(deleting.id);
      notify("Resume deleted.");
    } catch (deleteError) {
      notify(deleteError.message || "Could not delete the resume.", "error");
      throw deleteError;
    }
  }

  const usage = (resumeId) => applications.filter((item) => item.resumeId === resumeId).length;

  return (
    <div className="page">
      <header className="page-header page-header-row">
        <div>
          <span className="eyebrow">SECONDARY ENTITY · CRUD</span>
          <h1 className="page-title">My resumes<span className="brand-dot">.</span></h1>
          <p className="page-lead">Create resumes for different roles. JobNet compares them with every vacancy to calculate your match score.</p>
        </div>
        <button type="button" className="button button-primary" onClick={() => setEditing("new")}>+ New resume</button>
      </header>

      {loading ? (
        <LoadingState title="Loading your resumes..." />
      ) : error ? (
        <ErrorState error={error} />
      ) : resumes.length === 0 ? (
        <StatePanel title="No resumes yet" text="Create your first resume to start applying to jobs.">
          <button type="button" className="button button-primary" onClick={() => setEditing("new")}>Create a resume</button>
        </StatePanel>
      ) : (
        <div className="resume-grid">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} applicationsCount={usage(resume.id)} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing === "new" ? "New resume" : "Edit resume"} eyebrow="RESUME" onClose={closeForm} size="lg">
          <ResumeForm
            initial={editing === "new" ? null : editing}
            defaultName={user.displayName}
            suggestions={facets.data?.skills ?? []}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this resume?"
          text={`“${deleting.title}” will be removed. Applications you already sent keep a copy of its title and match score.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

export default ResumesPage;
