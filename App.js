import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SQLiteProvider } from 'expo-sqlite';
import { observeUser } from './src/auth';
import { initializeDatabase } from './src/database';
import { LoginScreen } from './src/LoginScreen';
import { LibraryScreen } from './src/LibraryScreen';
import { colors, styles } from './src/ui';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [databaseError, setDatabaseError] = useState('');
  useEffect(() => observeUser(setUser), []);

  return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      {user === undefined ? <ActivityIndicator color={colors.accent} style={styles.loading} /> : !user ? <LoginScreen /> :
        databaseError ? <Text style={[styles.error, styles.loading]}>{databaseError}</Text> :
        <SQLiteProvider databaseName="biblio-campus.db" onInit={initializeDatabase}
          onError={() => setDatabaseError('Impossible d’ouvrir la base locale. Relancez l’application.')}>
          <LibraryScreen key={user.uid} user={user} />
        </SQLiteProvider>}
    </SafeAreaView>
    </SafeAreaProvider>
  );
}
