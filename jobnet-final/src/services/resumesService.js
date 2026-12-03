import { deleteDoc, doc, orderBy, query, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { commit, subscribeToQuery, userCollection } from "./firestoreHelpers";

function toRecord(values) {
  return {
    title: values.title.trim(),
    fullName: values.fullName.trim(),
    category: values.category,
    level: values.level,
    workMode: values.workMode,
    expectedSalary: Number(values.expectedSalary) || 0,
    skills: values.skills,
    summary: values.summary.trim(),
  };
}

export function subscribeToResumes(uid, onData, onError) {
  return subscribeToQuery(query(userCollection(uid, "resumes"), orderBy("updatedAt", "desc")), onData, onError);
}

export function createResume(uid, values) {
  const ref = doc(userCollection(uid, "resumes"));
  return commit(
    setDoc(ref, { ...toRecord(values), createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  );
}

export function updateResume(uid, id, values) {
  return commit(updateDoc(doc(userCollection(uid, "resumes"), id), { ...toRecord(values), updatedAt: serverTimestamp() }));
}

export function deleteResume(uid, id) {
  return commit(deleteDoc(doc(userCollection(uid, "resumes"), id)));
}
