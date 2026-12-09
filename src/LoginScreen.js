import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { hasFirebase, isExpoGo, login, loginDemo, loginGitHub, loginGoogle, register } from './auth';
import { Brand, Button, colors, Icon, styles } from './ui';

const authErrors = {
  'auth/invalid-credential': 'Adresse e-mail ou mot de passe incorrect.',
  'auth/wrong-password': 'Adresse e-mail ou mot de passe incorrect.',
  'auth/user-not-found': 'Adresse e-mail ou mot de passe incorrect.',
  'auth/user-disabled': 'Ce compte a été désactivé.',
  'auth/too-many-requests': 'Trop de tentatives. Attendez quelques minutes avant de réessayer.',
  'auth/operation-not-allowed': 'Ce mode de connexion est indisponible pour le moment.',
  'auth/web-context-canceled': 'Vous avez annulé la connexion.',
  'auth/web-context-cancelled': 'Vous avez annulé la connexion.',
  'auth/web-network-request-failed': 'Vérifiez votre connexion Internet, puis réessayez.',
  'PLAY_SERVICES_NOT_AVAILABLE': 'Les services Google Play sont indisponibles. Mettez-les à jour, puis réessayez.',
  'biblio/google-unavailable': 'La connexion avec Google est indisponible pour le moment.',
  'biblio/expo-go-unavailable': 'Indisponible dans Expo Go. Utilisez le mode démo ou le build de développement.',
  'auth/invalid-email': 'L’adresse e-mail est invalide.',
  'auth/email-already-in-use': 'Un compte existe déjà pour cette adresse.',
  'auth/weak-password': 'Choisissez un mot de passe d’au moins 6 caractères.',
  'auth/network-request-failed': 'Vérifiez votre connexion Internet.',
  'auth/account-exists-with-different-credential': 'Connectez-vous avec la méthode déjà associée à cette adresse.',
};

function ProviderButton({ name, icon, onPress, disabled }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} onPress={onPress}
      disabled={disabled} style={({ pressed }) => [styles.provider, disabled && styles.disabled, pressed && styles.pressed]}>
      <Icon name={icon} size={20} />
      <Text style={styles.secondaryText}>Continuer avec {name}</Text>
    </Pressable>
  );
}

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  async function run(action, fallback) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(Object.hasOwn(authErrors, failure?.code) ? authErrors[failure.code] : fallback);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.loginPage} keyboardShouldPersistTaps="handled">
      <View style={styles.loginHero}>
        <Brand compact />
        <Text accessibilityRole="header" style={styles.loginTitle}>Bienvenue à la bibliothèque</Text>
        <Text style={styles.text}>Ouvrez votre espace pour gérer les livres et les prêts.</Text>
      </View>
      <View style={[styles.card, styles.authCard]}>
        <Text style={styles.subheading}>Connexion par e-mail</Text>
        <Text style={styles.label}>Adresse e-mail</Text>
        <TextInput accessibilityLabel="Adresse e-mail" style={styles.input} value={email}
          placeholder="nom@exemple.com" placeholderTextColor={colors.muted}
          onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
        <Text style={styles.label}>Mot de passe</Text>
        <View style={styles.password}>
          <TextInput accessibilityLabel="Mot de passe" style={[styles.input, styles.passwordInput]} value={password}
            onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" />
          <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            style={styles.iconButton} onPress={() => setShowPassword((visible) => !visible)}>
            <Icon name={showPassword ? 'hide' : 'show'} color={colors.muted} />
          </Pressable>
        </View>
        <Button title="Se connecter" disabled={busy || !email.trim() || !password} onPress={() => run(() => login(email, password), 'Impossible de vous connecter par e-mail. Réessayez.')} />
        <Button title="Créer un compte" secondary disabled={busy || !email.trim() || !password}
          onPress={() => run(() => register(email, password), 'Impossible de créer le compte. Réessayez.')} />
        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.text}>ou</Text>
          <View style={styles.line} />
        </View>
        <ProviderButton name="Google" icon="google" disabled={busy}
          onPress={() => run(loginGoogle, 'Impossible de vous connecter avec Google. Réessayez ou choisissez une autre méthode.')} />
        <ProviderButton name="GitHub" icon="github" disabled={busy}
          onPress={() => run(loginGitHub, 'Impossible de vous connecter avec GitHub. Réessayez ou choisissez une autre méthode.')} />
        {isExpoGo && (
          <>
            <Text style={styles.text}>
              {hasFirebase ? 'Expo Go : seule la connexion e-mail est disponible.' : 'Expo Go : Firebase n’est pas configuré, utilisez le mode démo.'}
            </Text>
            <Button title="Continuer en mode démo" secondary disabled={busy}
              onPress={() => run(loginDemo, 'Impossible d’ouvrir le mode démo.')} />
          </>
        )}
        {busy && <Text style={styles.text}>Connexion en cours…</Text>}
        {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
      </View>
    </ScrollView>
  );
}
