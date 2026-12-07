import { getAuth, createUserWithEmailAndPassword, OAuthProvider,
  GoogleAuthProvider, signInWithCredential, signInWithEmailAndPassword,
  signInWithRedirect, signOut, onAuthStateChanged } from '@react-native-firebase/auth';
import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin';

const auth = getAuth();
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export const observeUser = (listener) => onAuthStateChanged(auth, listener);
export const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
export const register = (email, password) => createUserWithEmailAndPassword(auth, email.trim(), password);
export const loginGitHub = () => signInWithRedirect(auth, new OAuthProvider('github.com'));
export const logout = async () => {
  await signOut(auth);
  if (webClientId) await GoogleSignin.signOut().catch(() => {});
};

export async function loginGoogle() {
  if (!webClientId) {
    const error = new Error('Client OAuth Web Google absent.');
    error.code = 'biblio/google-unavailable';
    throw error;
  }
  GoogleSignin.configure({ webClientId });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await GoogleSignin.signIn();
  if (!isSuccessResponse(result)) return;
  if (!result.data.idToken) throw new Error('Google n’a pas renvoyé le jeton de connexion.');
  await signInWithCredential(auth, GoogleAuthProvider.credential(result.data.idToken));
}
