import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Not implemented yet', 'Add Firebase delete user logic here.') },
      ]
    );
  };

  const Row = ({ label, value, onValueChange }) => (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
  value={value}
  onValueChange={onValueChange}
  trackColor={{ false: '#2a5a8c', true: '#f0c040' }}
  thumbColor={value ? '#1a1a2e' : '#7eb8f7'}
  ios_backgroundColor="#2a5a8c"
/>
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.inner}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Game Settings */}
        <Text style={styles.sectionTitle}>Game</Text>
        <View style={styles.section}>
          <Row label="🔊  Sound Effects" value={soundEnabled} onValueChange={setSoundEnabled} />
          <Row label="📳  Vibration" value={vibrationEnabled} onValueChange={setVibrationEnabled} />
          <Row label="✨  Animations" value={animationsEnabled} onValueChange={setAnimationsEnabled} />
        </View>

        {/* About */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.section}>
          <Pressable style={styles.row} onPress={() => navigation.navigate('Rules')}>
            <Text style={styles.rowLabel}>📖  How to Play</Text>
            <Text style={styles.rowArrow}>›</Text>
          </Pressable>
          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <Text style={styles.rowLabel}>📱  Version</Text>
            <Text style={styles.rowValue}>1.0.0</Text>
          </View>
        </View>

        {/* Account */}
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.section}>
          <Pressable style={styles.row} onPress={logout}>
            <Text style={[styles.rowLabel, { color: '#f0c040' }]}>🚪  Log Out</Text>
            <Text style={styles.rowArrow}>›</Text>
          </Pressable>
          <Pressable style={[styles.row, { borderBottomWidth: 0 }]} onPress={handleDeleteAccount}>
            <Text style={[styles.rowLabel, { color: '#c0392b' }]}>🗑  Delete Account</Text>
            <Text style={styles.rowArrow}>›</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d2137' },
  inner: { flex: 1, padding: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  backBtn: { padding: 8 },
  backBtnText: { color: '#7eb8f7', fontSize: 15 },
  headerTitle: { color: '#f0c040', fontSize: 20, fontWeight: '900' },
  sectionTitle: { color: '#7eb8f7', fontSize: 12, fontWeight: '700', letterSpacing: 2, marginBottom: 8, marginTop: 20 },
  section: { backgroundColor: '#132d47', borderRadius: 16, borderWidth: 1, borderColor: '#2a5a8c', overflow: 'hidden' },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a3a5c',
  },
  rowLabel: { color: '#e0e8ff', fontSize: 15 },
  rowValue: { color: '#7eb8f7', fontSize: 14 },
  rowArrow: { color: '#7eb8f7', fontSize: 20 },
});