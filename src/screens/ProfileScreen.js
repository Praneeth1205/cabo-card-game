import React, { useState } from 'react';
import {
  View, Text, Pressable, StyleSheet,
  TextInput, Alert, ActivityIndicator, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  linkWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, profile, logout, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.displayName || '');
  const [saving, setSaving] = useState(false);

  const [showUpgrade, setShowUpgrade] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const isGuest = user?.isAnonymous;

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await updateProfile({ displayName: name.trim() });
    setSaving(false);
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  const handleUpgrade = async () => {
    if (!email || !password) return Alert.alert('Error', 'Please fill in all fields.');
    setAuthLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        Alert.alert('Success!', 'You are now logged in. Your progress is saved!');
      } else {
        const credential = EmailAuthProvider.credential(email, password);
        await linkWithCredential(auth.currentUser, credential);
        await updateProfile({ displayName: name || 'Player', email });
        Alert.alert('Account Created!', 'Your guest progress has been saved!');
      }
      setShowUpgrade(false);
      setEmail('');
      setPassword('');
    } catch (e) {
      if (e.code === 'auth/email-already-in-use') {
        Alert.alert('Email already in use', 'Try logging in instead.', [
          { text: 'OK', onPress: () => setIsLogin(true) },
        ]);
      } else {
        Alert.alert('Error', e.message);
      }
    }
    setAuthLoading(false);
  };

  const gamesPlayed = profile?.gamesPlayed ?? 0;
  const gamesWon = profile?.gamesWon ?? 0;
  const gamesLost = gamesPlayed - gamesWon;
  const winRate = gamesPlayed > 0
    ? Math.round((gamesWon / gamesPlayed) * 100)
    : 0;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.inner}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Guest Banner */}
        {isGuest && (
          <Pressable style={styles.guestBanner} onPress={() => setShowUpgrade(true)}>
            <Text style={styles.guestBannerText}>⚠️ You're playing as a Guest</Text>
            <Text style={styles.guestBannerSub}>
              Tap to create an account and save your progress →
            </Text>
          </Pressable>
        )}

        {/* Avatar */}
        <View style={styles.avatarArea}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {isGuest ? '👤' : profile?.displayName?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>

          {editing && !isGuest ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setName}
                autoFocus
                maxLength={20}
                placeholderTextColor="#7eb8f7"
              />
              <Pressable style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                {saving
                  ? <ActivityIndicator color="#1a1a2e" size="small" />
                  : <Text style={styles.saveBtnText}>Save</Text>
                }
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => !isGuest && setEditing(true)}>
              <Text style={styles.displayName}>
                {isGuest ? 'Guest Player' : `${profile?.displayName}  ✏️`}
              </Text>
            </Pressable>
          )}

          <Text style={styles.emailText}>
            {isGuest ? 'No account — progress not saved' : user?.email}
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Row 1 */}
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{gamesPlayed}</Text>
            <Text style={styles.statLabel}>Played</Text>
          </View>
          <View style={styles.statDividerV} />
          <View style={styles.statBox}>
            <Text style={[styles.statValue, styles.statWon]}>{gamesWon}</Text>
            <Text style={styles.statLabel}>Won</Text>
          </View>

          {/* Horizontal divider */}
          <View style={styles.statDividerH} />

          {/* Row 2 */}
          <View style={styles.statBox}>
            <Text style={[styles.statValue, styles.statLost]}>{gamesLost}</Text>
            <Text style={styles.statLabel}>Lost</Text>
          </View>
          <View style={styles.statDividerV} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{winRate}%</Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>

          {/* Full width member since */}
          <View style={styles.statDividerH} />
          <View style={styles.statBoxFull}>
            <Text style={styles.statLabel}>Member Since</Text>
            <Text style={styles.statValueSmall}>
              {isGuest
                ? 'Guest Account'
                : profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    })
                  : '—'}
            </Text>
          </View>
        </View>

        {/* Action Button */}
        {isGuest ? (
          <Pressable style={styles.createAccountBtn} onPress={() => setShowUpgrade(true)}>
            <Text style={styles.createAccountBtnText}>🔐 Create Account / Log In</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>Log Out</Text>
          </Pressable>
        )}
      </View>

      {/* Upgrade Modal */}
      <Modal visible={showUpgrade} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {isLogin ? '👋 Welcome Back' : '🔐 Save Your Progress'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {isLogin
                ? 'Log in to your existing account'
                : 'Create a free account to save your stats permanently'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#7eb8f7"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#7eb8f7"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Pressable
              style={styles.upgradeBtn}
              onPress={handleUpgrade}
              disabled={authLoading}
            >
              {authLoading
                ? <ActivityIndicator color="#1a1a2e" />
                : <Text style={styles.upgradeBtnText}>
                    {isLogin ? 'Log In' : 'Create Account & Save'}
                  </Text>
              }
            </Pressable>

            <Pressable onPress={() => setIsLogin(!isLogin)} style={styles.switchBtn}>
              <Text style={styles.switchText}>
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <Text style={styles.switchLink}>{isLogin ? 'Sign Up' : 'Log In'}</Text>
              </Text>
            </Pressable>

            <Pressable onPress={() => setShowUpgrade(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnText}>Maybe Later</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d2137' },
  inner: { flex: 1, padding: 24 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16,
  },
  backBtn: { padding: 8 },
  backBtnText: { color: '#7eb8f7', fontSize: 15 },
  headerTitle: { color: '#f0c040', fontSize: 20, fontWeight: '900' },

  guestBanner: {
    backgroundColor: '#1a3a5c', borderRadius: 14, padding: 14,
    marginBottom: 16, borderWidth: 1, borderColor: '#f39c12',
  },
  guestBannerText: { color: '#f39c12', fontWeight: '700', fontSize: 14 },
  guestBannerSub: { color: '#7eb8f7', fontSize: 12, marginTop: 4 },

  avatarArea: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#1a3a5c', borderWidth: 3, borderColor: '#f0c040',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { color: '#f0c040', fontSize: 40, fontWeight: '900' },
  displayName: { color: '#e0e8ff', fontSize: 22, fontWeight: '700', marginBottom: 4 },
  emailText: { color: '#7eb8f7', fontSize: 13 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  nameInput: {
    backgroundColor: '#132d47', borderWidth: 1, borderColor: '#2a5a8c',
    borderRadius: 10, padding: 10, color: '#fff', fontSize: 16, minWidth: 150,
  },
  saveBtn: {
    backgroundColor: '#f0c040', borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  saveBtnText: { color: '#1a1a2e', fontWeight: '900' },

  // Stats
  statsGrid: {
    backgroundColor: '#132d47', borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: '#2a5a8c', marginBottom: 24,
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
  },
  statBox: { width: '45%', alignItems: 'center', paddingVertical: 10 },
  statBoxFull: { width: '100%', alignItems: 'center', paddingTop: 12 },
  statDividerV: { width: 1, height: 60, backgroundColor: '#2a5a8c', alignSelf: 'center' },
  statDividerH: { width: '100%', height: 1, backgroundColor: '#2a5a8c', marginVertical: 4 },
  statValue: { color: '#f0c040', fontSize: 28, fontWeight: '900' },
  statValueSmall: { color: '#e0e8ff', fontSize: 14, fontWeight: '600', marginTop: 4 },
  statWon: { color: '#2ecc71' },
  statLost: { color: '#e74c3c' },
  statLabel: { color: '#7eb8f7', fontSize: 12, marginTop: 4 },

  createAccountBtn: {
    backgroundColor: '#f0c040', borderRadius: 16,
    padding: 16, alignItems: 'center',
  },
  createAccountBtnText: { color: '#1a1a2e', fontSize: 16, fontWeight: '900' },
  logoutBtn: {
    borderWidth: 1.5, borderColor: '#c0392b',
    borderRadius: 16, padding: 16, alignItems: 'center',
  },
  logoutBtnText: { color: '#c0392b', fontSize: 16, fontWeight: '700' },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center', padding: 24,
  },
  modalBox: {
    backgroundColor: '#0d2137', borderRadius: 20, padding: 24,
    borderWidth: 1, borderColor: '#2a5a8c',
  },
  modalTitle: {
    color: '#f0c040', fontSize: 22, fontWeight: '900',
    marginBottom: 6, textAlign: 'center',
  },
  modalSubtitle: {
    color: '#7eb8f7', fontSize: 13, marginBottom: 20,
    textAlign: 'center', lineHeight: 18,
  },
  input: {
    backgroundColor: '#132d47', borderWidth: 1, borderColor: '#2a5a8c',
    borderRadius: 12, padding: 14, color: '#fff', fontSize: 15, marginBottom: 12,
  },
  upgradeBtn: {
    backgroundColor: '#f0c040', borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 4,
  },
  upgradeBtnText: { color: '#1a1a2e', fontWeight: '900', fontSize: 16 },
  switchBtn: { padding: 12, alignItems: 'center' },
  switchText: { color: '#7eb8f7', fontSize: 13 },
  switchLink: { color: '#f0c040', fontWeight: '700' },
  cancelBtn: { padding: 10, alignItems: 'center' },
  cancelBtnText: { color: '#7eb8f7', fontSize: 13, textDecorationLine: 'underline' },
});