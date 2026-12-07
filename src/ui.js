import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

export const colors = {
  background: '#f5f6f8',
  white: '#ffffff',
  ink: '#161c28',
  muted: '#566174',
  border: '#e0e4eb',
  accent: '#1954bf',
  tint: '#e8efff',
  green: '#146346',
  greenTint: '#e7f5ee',
};

const icons = {
  loans: require('../assets/swap-horizontal-outline.png'),
  books: require('../assets/book-outline.png'),
  readers: require('../assets/people-outline.png'),
  authors: require('../assets/create-outline.png'),
  categories: require('../assets/grid-outline.png'),
  google: require('../assets/google.png'),
  github: require('../assets/logo-github.png'),
  show: require('../assets/eye-outline.png'),
  hide: require('../assets/eye-off-outline.png'),
  logout: require('../assets/log-out-outline.png'),
  add: require('../assets/add-outline.png'),
};

export function Icon({ name, color, size = 22 }) {
  return <Image accessible={false} source={icons[name]}
    style={{ width: size, height: size, tintColor: color }} resizeMode="contain" />;
}

export function Button({ title, onPress, disabled, secondary = false, danger = false, icon, style }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}
      disabled={disabled} onPress={onPress}
      style={({ pressed }) => [
        styles.button, secondary && styles.secondary, style,
        disabled && styles.disabled, pressed && styles.pressed,
      ]}>
      {icon && <Icon name={icon} size={20} color={secondary ? colors.ink : colors.white} />}
      <Text style={[styles.buttonText, secondary && styles.secondaryText, danger && styles.dangerText]}>{title}</Text>
    </Pressable>
  );
}

export function Brand({ compact = false }) {
  return (
    <View style={styles.brand}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.brandMark}>
        <View style={styles.bookPage} />
        <View style={styles.bookPage} />
      </View>
      <Text style={compact ? styles.subheading : styles.title}>Biblio Campus</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  loading: { margin: 28 },
  page: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 26 },
  loginPage: { flexGrow: 1, gap: 18, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  loginHero: { backgroundColor: '#e8efff', borderRadius: 26, padding: 22, gap: 10 },
  loginTitle: { color: colors.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.6 },
  authCard: { gap: 12, padding: 20 },
  provider: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    minHeight: 50, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 13, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.white },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  password: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1,
    backgroundColor: colors.background, borderColor: colors.border },
  passwordInput: { flex: 1, borderWidth: 0 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  iconTile: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.tint },
  empty: { alignItems: 'center', paddingVertical: 26 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6,
    paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  metaValue: { color: colors.ink, fontSize: 14, fontWeight: '600', flexShrink: 1 },
  field: { gap: 7 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.accent,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 },
  bookPage: { width: 9, height: 16, borderWidth: 1.4, borderColor: colors.white, borderRadius: 2 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '900', letterSpacing: -0.8 },
  heading: { color: colors.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.55 },
  subheading: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  text: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, backgroundColor: colors.white, paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  hero: { backgroundColor: '#222937', borderRadius: 22, padding: 18,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  heroLabel: { color: '#a9c7ff', fontSize: 13, fontWeight: '700' },
  heroTitle: { color: colors.white, fontSize: 23, fontWeight: '800', marginTop: 4 },
  heroNote: { color: '#d7dce5', fontSize: 13, marginTop: 3 },
  heroMetric: { color: colors.white, fontSize: 28, fontWeight: '800', textAlign: 'right' },
  stack: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  input: { minHeight: 49, borderWidth: 1, borderColor: colors.border, fontSize: 15,
    borderRadius: 14, backgroundColor: colors.background, paddingHorizontal: 13, color: colors.ink },
  card: { backgroundColor: colors.white, padding: 16, borderRadius: 20, gap: 10,
    borderWidth: 1, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  cardTitle: { flexGrow: 1, flexShrink: 1 },
  badge: { color: colors.accent, backgroundColor: colors.tint, fontSize: 12,
    fontWeight: '800', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, overflow: 'hidden' },
  returned: { color: colors.green, backgroundColor: colors.greenTint },
  tabs: { flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1,
    borderColor: colors.border, paddingHorizontal: 6, paddingVertical: 5 },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  tabIcon: { width: 38, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  activeIcon: { backgroundColor: colors.tint },
  activeLabel: { color: colors.accent },
  button: { borderRadius: 13, paddingHorizontal: 13, paddingVertical: 9, minHeight: 44,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: colors.accent, borderWidth: 1, borderColor: colors.accent },
  secondary: { backgroundColor: colors.white, borderColor: colors.border },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.75 },
  buttonText: { color: colors.white, fontWeight: '800', textAlign: 'center' },
  secondaryText: { color: colors.ink },
  dangerText: { color: colors.accent },
  error: { color: '#a61629', fontWeight: '700' },
});
