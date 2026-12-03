import { collection, onSnapshot } from "firebase/firestore";
import { db, FIREBASE_NOT_CONFIGURED, isFirebaseConfigured } from "./firebase";

export function userCollection(uid, name) {
  if (!isFirebaseConfigured) throw new Error(FIREBASE_NOT_CONFIGURED);
  if (!uid) throw new Error("You need to be logged in.");
  return collection(db, "users", uid, name);
}

function normalize(value) {
  if (value && typeof value.toDate === "function") return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalize(item)]));
  }
  return value;
}

export function subscribeToQuery(queryRef, onData, onError) {
  return onSnapshot(
    queryRef,
    (snapshot) =>
      onData(
        snapshot.docs.map((document) => ({
          id: document.id,
          ...normalize(document.data({ serverTimestamps: "estimate" })),
        })),
        { fromCache: snapshot.metadata.fromCache }
      ),
    onError
  );
}

export async function commit(write) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    write.catch(() => {});
    return { queued: true };
  }
  await write;
  return { queued: false };
}
