// Authentification utilisée uniquement dans Expo Go.
// - Si la config Firebase Web est fournie (.env), on utilise le SDK JS Firebase (e-mail / mot de passe).
// - Sinon, un mode démo local permet quand même de tester l'application.
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};
export const hasFirebase = !!(config.apiKey && config.projectId && config.appId);

const unavailable = (code = 'biblio/expo-go-unavailable') => {
  const error = new Error('Indisponible dans Expo Go.');
  error.code = code;
  return Promise.reject(error);
};

let auth = null;
let fb = null;
if (hasFirebase) {
  const { initializeApp, getApps } = require('firebase/app');
  fb = require('firebase/auth');
  const app = getApps()[0] ?? initializeApp(config);
  try { auth = fb.initializeAuth(app); } catch { auth = fb.getAuth(app); }
}

// Mode démo : utilisateur local en mémoire.
let demoUser = null;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener(demoUser));

export function observeUser(listener) {
  const stopFirebase = auth ? fb.onAuthStateChanged(auth, (user) => { if (!demoUser) listener(user); }) : null;
  listeners.add(listener);
  if (!auth) listener(demoUser);
  return () => { listeners.delete(listener); stopFirebase?.(); };
}

export const login = (email, password) =>
  auth ? fb.signInWithEmailAndPassword(auth, email.trim(), password) : unavailable();
export const register = (email, password) =>
  auth ? fb.createUserWithEmailAndPassword(auth, email.trim(), password) : unavailable();
export const loginGoogle = () => unavailable();
export const loginGitHub = () => unavailable();

export async function loginDemo() {
  demoUser = { uid: 'demo', email: 'demo@bibliocampus.local', isDemo: true };
  emit();
}

export async function logout() {
  if (demoUser) { demoUser = null; emit(); if (auth) listeners.forEach((l) => l(auth.currentUser)); return; }
  if (auth) await fb.signOut(auth);
}
