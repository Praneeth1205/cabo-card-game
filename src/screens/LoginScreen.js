import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { auth } from '../firebase/config';

export default function LoginScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async () => {
  if (!email || !password) return Alert.alert('Error', 'Please fill in all fields.');
  if (!isLogin && !username.trim()) return Alert.alert('Error', 'Please enter a username.');
  setLoading(true);
  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      // Step 1 — create account
      const result = await createUserWithEmailAndPassword(auth, email, password);
      // Step 2 — save username to Firebase Auth immediately
      await firebaseUpdateProfile(result.user, {
        displayName: username.trim(),
      });
      // Step 3 — force reload so AuthContext picks up the new displayName
      await result.user.reload();
    }
  } catch (e) {
    Alert.alert('Error', e.message);
  }
  setLoading(false);
};

  const handleGuest = async () => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>CABO</Text>
          <Text style={styles.subtitle}>The Card Game</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </Text>

            {/* Username field — only on signup */}
            {!isLogin && (
              <View>
                <Text style={styles.fieldLabel}>Username</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. CardShark99"
                  placeholderTextColor="#4a7aaa"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  maxLength={20}
                />
              </View>
            )}

            <Text style={styles.fieldLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@email.com"
              placeholderTextColor="#4a7aaa"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Min. 6 characters"
              placeholderTextColor="#4a7aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Pressable
              style={styles.primaryBtn}
              onPress={handleEmailAuth}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#1a1a2e" />
                : <Text style={styles.primaryBtnText}>
                    {isLogin ? 'Log In' : 'Sign Up'}
                  </Text>
              }
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              style={styles.guestBtn}
              onPress={handleGuest}
              disabled={loading}
            >
              <Text style={styles.guestBtnText}>Play as Guest</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => {
            setIsLogin(!isLogin);
            setUsername('');
          }}>
            <Text style={styles.switchText}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <Text style={styles.switchLink}>
                {isLogin ? 'Sign Up' : 'Log In'}
              </Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d2137' },
  flex: { flex: 1 },
  inner: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { fontSize: 56, fontWeight: '900', color: '#f0c040', letterSpacing: 12 },
  subtitle: { color: '#7eb8f7', fontSize: 16, marginBottom: 40, letterSpacing: 4 },
  card: {
    width: '100%', backgroundColor: '#132d47', borderRadius: 20,
    padding: 24, borderWidth: 1, borderColor: '#2a5a8c',
  },
  cardTitle: {
    color: '#e0e8ff', fontSize: 20, fontWeight: '700',
    marginBottom: 20, textAlign: 'center',
  },
  fieldLabel: {
    color: '#7eb8f7', fontSize: 12, fontWeight: '600',
    marginBottom: 6, letterSpacing: 1,
  },
  input: {
    backgroundColor: '#0d2137', borderWidth: 1, borderColor: '#2a5a8c',
    borderRadius: 12, padding: 14, color: '#fff', fontSize: 15, marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: '#f0c040', borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 4,
  },
  primaryBtnText: { color: '#1a1a2e', fontWeight: '900', fontSize: 16 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#2a5a8c' },
  dividerText: { color: '#7eb8f7', marginHorizontal: 10 },
  guestBtn: {
    borderWidth: 1, borderColor: '#2a5a8c', borderRadius: 12,
    padding: 14, alignItems: 'center',
  },
  guestBtnText: { color: '#7eb8f7', fontSize: 15 },
  switchText: { color: '#7eb8f7', marginTop: 24, fontSize: 14 },
  switchLink: { color: '#f0c040', fontWeight: '700' },
});