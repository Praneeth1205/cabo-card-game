import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext({});
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 5000);

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(timeout);
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          await loadOrCreateProfile(firebaseUser);
        } catch (e) {
          console.log('Profile load error:', e);
          setProfile({
            displayName: firebaseUser.displayName || 'Player',
            email: firebaseUser.email || '',
            gamesPlayed: 0,
            gamesWon: 0,
            createdAt: new Date().toISOString(),
          });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      clearTimeout(timeout);
      unsub();
    };
  }, []);

  const loadOrCreateProfile = async (firebaseUser) => {
    const ref = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(ref);
    const displayName =
      firebaseUser.displayName ||
      snap.data()?.displayName ||
      'Player';

    if (snap.exists()) {
      const updated = { ...snap.data(), displayName };
      await setDoc(ref, updated, { merge: true });
      setProfile(updated);
    } else {
      const newProfile = {
        displayName,
        email: firebaseUser.email || '',
        gamesPlayed: 0,
        gamesWon: 0,
        createdAt: new Date().toISOString(),
      };
      await setDoc(ref, newProfile);
      setProfile(newProfile);
    }
  };

  const logout = () => signOut(auth);

  const updateProfile = async (data) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    const updated = { ...profile, ...data };
    await setDoc(ref, updated, { merge: true });
    setProfile(updated);
  };

  // Call this when a game ends
  const recordGameResult = async (won) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    const currentPlayed = profile?.gamesPlayed ?? 0;
    const currentWon = profile?.gamesWon ?? 0;
    const updated = {
      ...profile,
      gamesPlayed: currentPlayed + 1,
      gamesWon: won ? currentWon + 1 : currentWon,
    };
    await setDoc(ref, updated, { merge: true });
    setProfile(updated);
  };

  return (
    <AuthContext.Provider value={{
      user, profile, loading,
      logout, updateProfile, recordGameResult,
    }}>
      {children}
    </AuthContext.Provider>
  );
}