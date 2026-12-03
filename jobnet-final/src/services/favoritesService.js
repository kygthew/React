import { deleteDoc, doc, orderBy, query, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { commit, subscribeToQuery, userCollection } from "./firestoreHelpers";
import { readJSON, removeKey, writeJSON } from "./storageService";
import { toJobSnapshot } from "./jobsService";

const GUEST_KEY = "jobnet-guest-favorites";

export function toFavorite(job, note = "") {
  return { id: job.id, jobId: job.id, job: toJobSnapshot(job), note, createdAt: new Date().toISOString() };
}

export function loadGuestFavorites() {
  const list = readJSON(GUEST_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveGuestFavorites(list) {
  writeJSON(GUEST_KEY, list);
}

export function clearGuestFavorites() {
  removeKey(GUEST_KEY);
}

export function subscribeToFavorites(uid, onData, onError) {
  return subscribeToQuery(query(userCollection(uid, "favorites"), orderBy("createdAt", "desc")), onData, onError);
}

export function addFavorite(uid, job, note = "") {
  const { id, createdAt, ...record } = toFavorite(job, note);
  return commit(setDoc(doc(userCollection(uid, "favorites"), id), { ...record, createdAt: serverTimestamp() }));
}

export function updateFavoriteNote(uid, jobId, note) {
  return commit(updateDoc(doc(userCollection(uid, "favorites"), jobId), { note: note.trim() }));
}

export function removeFavorite(uid, jobId) {
  return commit(deleteDoc(doc(userCollection(uid, "favorites"), jobId)));
}

export async function mergeGuestFavorites(uid, guestFavorites) {
  if (!guestFavorites.length) return 0;
  const batch = writeBatch(db);
  guestFavorites.forEach(({ id, createdAt, ...record }) => {
    batch.set(doc(userCollection(uid, "favorites"), id), { ...record, createdAt: serverTimestamp() }, { merge: true });
  });
  await commit(batch.commit());
  clearGuestFavorites();
  return guestFavorites.length;
}
