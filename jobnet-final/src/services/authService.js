import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, FIREBASE_NOT_CONFIGURED, isFirebaseConfigured } from "./firebase";

const messages = {
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/invalid-email": "The email address is not valid.",
  "auth/weak-password": "The password is too weak.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/too-many-requests": "Too many attempts. Please wait a minute and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/user-disabled": "This account has been disabled.",
};

export function authErrorMessage(error) {
  return messages[error?.code] ?? error?.message ?? "Something went wrong. Please try again.";
}

function ensureConfigured() {
  if (!isFirebaseConfigured) throw new Error(FIREBASE_NOT_CONFIGURED);
}

function toUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
    createdAt: firebaseUser.metadata?.creationTime ?? null,
    lastLoginAt: firebaseUser.metadata?.lastSignInTime ?? null,
  };
}

export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (firebaseUser) => callback(toUser(firebaseUser)));
}

export async function signUp({ name, email, password }) {
  ensureConfigured();
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(user, { displayName: name.trim() });
  await setDoc(doc(db, "users", user.uid), {
    displayName: name.trim(),
    email: user.email,
    createdAt: serverTimestamp(),
  });
  return toUser({ ...user, displayName: name.trim() });
}

export async function signIn({ email, password }) {
  ensureConfigured();
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  return toUser(user);
}

export function logOut() {
  ensureConfigured();
  return signOut(auth);
}

export async function fetchUserProfile(uid) {
  ensureConfigured();
  const snapshot = await getDoc(doc(db, "users", uid));
  return snapshot.exists() ? snapshot.data() : null;
}
