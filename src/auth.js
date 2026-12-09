import Constants, { ExecutionEnvironment } from 'expo-constants';

// Expo Go ne contient pas les modules natifs Firebase / Google Sign-In.
// On charge donc l'implémentation adaptée à l'environnement, à la demande.
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const impl = isExpoGo ? require('./auth.expo-go') : require('./auth.native-modules');

export const observeUser = impl.observeUser;
export const login = impl.login;
export const register = impl.register;
export const loginGoogle = impl.loginGoogle;
export const loginGitHub = impl.loginGitHub;
export const logout = impl.logout;
export const loginDemo = impl.loginDemo ?? (async () => {});
export const hasFirebase = impl.hasFirebase ?? true;
