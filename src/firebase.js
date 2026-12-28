import { initializeApp, getApps } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, signInAnonymously } from 'firebase/auth';
import { getDatabase, ref, set, onValue, onDisconnect, serverTimestamp, get } from 'firebase/database';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
export const firebaseReady = Boolean(config.apiKey && config.authDomain && config.databaseURL && config.projectId && config.appId);
const app = firebaseReady ? (getApps()[0] || initializeApp(config)) : null;
export const auth = app ? getAuth(app) : null;
const db = app ? getDatabase(app) : null;
export function watchAuth(callback) {
  if (!auth) { callback(null); return () => {}; }
  return onAuthStateChanged(auth, callback);
}
export async function signInOperator(email, password) {
  if (!auth) throw new Error('Firebase is not configured. Add the Firebase project settings first.');
  return signInWithEmailAndPassword(auth, email, password);
}
export async function signOutOperator() {
  if (auth) await signOut(auth);
}
export function watchPublishedBoard(callback) {
  if (!db) { callback(null); return () => {}; }
  return onValue(ref(db, 'room/public/board'), snapshot => callback(snapshot.val()));
}
export async function publishMusicTrack(url) {
  if (!auth?.currentUser || !db) throw new Error('Sign in to the private operator account first.');
  await set(ref(db, 'room/public/music'), { url, updatedAt: serverTimestamp(), updatedBy: auth.currentUser.uid });
}
export function watchMusicTrack(callback) {
  if (!db) { callback(null); return () => {}; }
  return onValue(ref(db, 'room/public/music'), snapshot => callback(snapshot.val()));
}
export async function publishBoard(board) {
  if (!auth?.currentUser || !db) throw new Error('Sign in to the private operator account first.');
  await set(ref(db, 'room/public/board'), { title: String(board.title || 'SPORT DOG SQUARES'), names: board.names.map(v => String(v || '').slice(0,48)), updatedAt: serverTimestamp(), updatedBy: auth.currentUser.uid });
}
export async function startPresence(onCount) {
  if (!db || !auth) { onCount('—'); return; }
  try {
    if (!auth.currentUser) await signInAnonymously(auth);
    const uid = auth.currentUser.uid;
    const connectedRef = ref(db, '.info/connected');
    const ownRef = ref(db, 'presence/public/' + uid);
    onValue(connectedRef, async snapshot => {
      if (snapshot.val() !== true) return;
      await onDisconnect(ownRef).remove();
      await set(ownRef, { connectedAt: serverTimestamp() });
    });
    onValue(ref(db, 'presence/public'), snapshot => onCount(snapshot.numChildren()));
  } catch { onCount('—'); }
}
