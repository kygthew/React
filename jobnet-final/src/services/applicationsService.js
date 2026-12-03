import { arrayUnion, deleteDoc, doc, getDoc, orderBy, query, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { commit, subscribeToQuery, userCollection } from "./firestoreHelpers";
import { registerApplication, toJobSnapshot, unregisterApplication } from "./jobsService";
import { computeMatch, simulateEmployerDecision } from "../utils/matching";

const historyEntry = (status, note) => ({ status, note, at: new Date().toISOString() });

export function subscribeToApplications(uid, onData, onError) {
  return subscribeToQuery(query(userCollection(uid, "applications"), orderBy("updatedAt", "desc")), onData, onError);
}

export async function applyToJob(uid, job, resume, coverNote = "") {
  const ref = doc(userCollection(uid, "applications"), job.id);
  const existing = await getDoc(ref).catch(() => null);

  if (existing?.exists() && existing.data().status !== "withdrawn") {
    throw new Error("You have already applied to this job.");
  }

  const match = computeMatch(job, resume);

  await commit(
    setDoc(ref, {
      jobId: job.id,
      job: toJobSnapshot(job),
      resumeId: resume.id,
      resumeTitle: resume.title,
      matchScore: match.score,
      matchBreakdown: match.breakdown,
      matchedSkills: match.matchedSkills,
      missingSkills: match.missingSkills,
      coverNote: coverNote.trim(),
      status: "applied",
      history: [historyEntry("applied", `Applied with resume "${resume.title}".`)],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  await registerApplication(job.id);
  return match;
}

export async function requestEmployerResponse(uid, application) {
  const decision = simulateEmployerDecision(application);
  await commit(
    updateDoc(doc(userCollection(uid, "applications"), application.id), {
      status: decision.status,
      history: arrayUnion(historyEntry(decision.status, decision.note)),
      updatedAt: serverTimestamp(),
    })
  );
  return decision;
}

export function updateApplicationNote(uid, id, coverNote) {
  return commit(
    updateDoc(doc(userCollection(uid, "applications"), id), { coverNote: coverNote.trim(), updatedAt: serverTimestamp() })
  );
}

export async function withdrawApplication(uid, application) {
  await commit(
    updateDoc(doc(userCollection(uid, "applications"), application.id), {
      status: "withdrawn",
      history: arrayUnion(historyEntry("withdrawn", "You withdrew this application.")),
      updatedAt: serverTimestamp(),
    })
  );
  await unregisterApplication(application.jobId);
}

export async function deleteApplication(uid, application) {
  await commit(deleteDoc(doc(userCollection(uid, "applications"), application.id)));
  if (application.status !== "withdrawn") await unregisterApplication(application.jobId);
}
