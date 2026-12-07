import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { logout } from './auth';
import { deleteRecord, LibraryError, loadRecords, saveRecord } from './repository';
import { sections } from './sections';
import { Brand, Button, colors, Icon, styles } from './ui';


export function LibraryScreen({ user }) {
  const db = useSQLiteContext();
  const [section, setSection] = useState(sections[0]);
  const [records, setRecords] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const refresh = useCallback(async () => setRecords(await loadRecords(db, user.uid)), [db, user.uid]);

  const run = useCallback(async (operation, fallback) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await operation();
    } catch (failure) {
      setError(failure instanceof LibraryError ? failure.message : fallback);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, []);
  useEffect(() => { void run(refresh, 'Impossible de charger les fiches. Réessayez.'); }, [refresh, run]);

  function recordLabel(table, id) {
    const item = records?.[table]?.find((candidate) => candidate.id === id);
    if (!item) return '—';
    if (table === 'readers') return `${item.name} (${item.matricule})`;
    return item.title ?? item.name;
  }

  function display(field, value) {
    if (field.ref) return recordLabel(field.ref, value);
    return value || '—';
  }

  function remove(item) {
    Alert.alert('Supprimer cette fiche ?', 'La suppression est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => run(async () => {
        await deleteRecord(db, user.uid, section.table, item.id);
        await refresh();
      }, 'Impossible de supprimer la fiche. Réessayez.') },
    ]);
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Brand compact />
        <Button title="Déconnexion" icon="logout" secondary disabled={busy} onPress={() => run(logout, 'Impossible de vous déconnecter. Réessayez.')} />
      </View>
      <ScrollView key={section.table} contentContainerStyle={[styles.page, styles.stack]}
        keyboardShouldPersistTaps="handled">
        {!draft && section.table === 'loans' && records && (
          <View style={styles.hero}>
            <View style={styles.cardTitle}>
              <Text style={styles.heroLabel}>Circulation</Text>
              <Text style={styles.heroTitle}>Suivi des prêts</Text>
            </View>
            <View>
              <Text style={styles.heroMetric}>{records.loans.filter(({ returned_on }) => !returned_on).length}</Text>
              <Text style={styles.heroNote}>En cours</Text>
            </View>
          </View>
        )}
        <View style={styles.toolbar}>
          <Text accessibilityRole="header" style={styles.heading}>{section.title}</Text>
          {records && !draft && (
            <Button title="Ajouter" icon="add" disabled={busy} onPress={() => { setError(''); setDraft({}); }} />
          )}
        </View>
        {!draft && !!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        {!records && (busy ? <Text style={styles.text}>Chargement…</Text> :
          <Button title="Réessayer" onPress={() => run(refresh, 'Impossible de charger les fiches. Réessayez.')} />)}
        {records && !draft && <>
          {records[section.table].length === 0 && <View style={[styles.card, styles.empty]}>
                <View style={styles.iconTile}><Icon name={section.table} color={colors.accent} /></View>
                <Text style={styles.subheading}>Aucune fiche</Text>
                <Text style={styles.text}>Appuyez sur Ajouter pour créer une fiche.</Text>
              </View>}
          {records[section.table].map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconTile}><Icon name={section.table} color={colors.accent} /></View>
                <Text style={[styles.subheading, styles.cardTitle]}>
                  {display(section.fields.find(({ key }) => key === section.primary), item[section.primary])}
                </Text>
                {section.table === 'loans' && (
                  <Text style={[styles.badge, item.returned_on && styles.returned]}>
                    {item.returned_on ? 'Rendu' : 'En cours'}
                  </Text>
                )}
              </View>
              {section.fields.filter(({ key }) => key !== section.primary).map((field) => (
                <View key={field.key} style={styles.metaRow}>
                  <Text style={styles.text}>{field.label}</Text>
                  <Text style={styles.metaValue}>{display(field, item[field.key])}</Text>
                </View>
              ))}
              <View style={styles.row}>
                <Button title="Modifier" secondary disabled={busy} onPress={() => { setError(''); setDraft(item); }} />
                <Button title="Supprimer" secondary danger disabled={busy} onPress={() => remove(item)} />
              </View>
            </View>
          ))}
        </>}
        {draft && <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconTile}><Icon name={section.table} color={colors.accent} /></View>
            <Text style={styles.subheading}>{draft.id ? 'Modifier la fiche' : 'Nouvelle fiche'}</Text>
          </View>
          {section.fields.map((field) => (
            <View key={field.key} style={styles.field}>
              <Text style={styles.label}>{field.label}{field.optional ? ' (facultatif)' : ''}</Text>
              {field.ref ? <View style={styles.row}>
                {records[field.ref].length === 0 && <Text style={styles.text}>
                  Ajoutez une fiche dans « {sections.find(({ table }) => table === field.ref).title} ».
                </Text>}
                {records[field.ref].map(({ id }) => (
                  <Button key={id} title={recordLabel(field.ref, id)} disabled={busy}
                    secondary={draft[field.key] !== id}
                    onPress={() => setDraft((current) => ({ ...current, [field.key]: id }))} />
                ))}
              </View> : <TextInput style={styles.input} accessibilityLabel={field.label} editable={!busy}
                placeholder={field.date ? 'AAAA-MM-JJ' : undefined} placeholderTextColor={colors.muted}
                value={draft[field.key] ?? ''} onChangeText={(value) =>
                  setDraft((current) => ({ ...current, [field.key]: value }))} />}
            </View>
          ))}
          <View style={styles.row}>
            <Button title="Enregistrer" disabled={busy} onPress={() => run(async () => {
              await saveRecord(db, user.uid, section.table, draft);
              setDraft(null);
              await refresh();
            }, 'Impossible d’enregistrer la fiche. Réessayez.')} />
            <Button title="Annuler" secondary disabled={busy} onPress={() => { setDraft(null); setError(''); }} />
          </View>
          {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        </View>}
      </ScrollView>
      <View style={styles.tabs}>
        {sections.map((item) => {
          const selected = item === section;
          return (
            <Pressable key={item.table} accessibilityRole="tab" accessibilityLabel={item.title}
              accessibilityState={{ selected, disabled: busy }} disabled={busy}
              onPress={() => { setSection(item); setDraft(null); setError(''); }} style={styles.tab}>
              <View style={[styles.tabIcon, selected && styles.activeIcon]}>
                <Icon name={item.table} color={selected ? colors.accent : colors.muted} />
              </View>
              <Text style={[styles.tabLabel, selected && styles.activeLabel]}>{item.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
