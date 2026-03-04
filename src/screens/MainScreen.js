import React, { useState } from 'react';
import {
  View, Text, Pressable, StyleSheet,
  SafeAreaView, Modal, ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const MODES = [
  { id: 'ai', label: '🤖 vs AI', desc: 'Play against computer opponents' },
  { id: 'online', label: '🌐 Online', desc: 'Play with random players online' },
  { id: 'create_room', label: '🏠 Create Room', desc: 'Create a private room with friends' },
  { id: 'pass_play', label: '📱 Pass & Play', desc: 'Take turns on one device' },
];

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export default function MainScreen({ navigation }) {
  const { profile } = useAuth();

  // Modal state
  const [showModeModal, setShowModeModal] = useState(false);
  const [selectedMode, setSelectedMode] = useState(null);
  const [numPlayers, setNumPlayers] = useState(null);
  const [aiDifficulty, setAiDifficulty] = useState(null);

  // Step tracking: 'mode' → 'players' → 'difficulty' (ai only)
  const [step, setStep] = useState('mode');

  const resetModal = () => {
    setShowModeModal(false);
    setSelectedMode(null);
    setNumPlayers(null);
    setAiDifficulty(null);
    setStep('mode');
  };

  const handleModeSelect = (mode) => {
    setSelectedMode(mode);
    if (mode === 'online' || mode === 'create_room') {
      // Placeholder for now
      resetModal();
      alert('Coming Soon! Online multiplayer is under development.');
      return;
    }
    setStep('players');
  };

  const handleNumPlayers = (n) => {
    setNumPlayers(n);
    if (selectedMode === 'ai') {
      setStep('difficulty');
    } else {
      // Pass & Play — go straight to game
      resetModal();
      navigation.navigate('Game', {
        mode: 'pass_play',
        numPlayers: n,
      });
    }
  };

  const handleDifficultySelect = (difficulty) => {
    setAiDifficulty(difficulty);
    resetModal();
    navigation.navigate('Game', {
      mode: 'ai',
      numPlayers,
      difficulty: difficulty.toLowerCase(),
    });
  };

  const handleBack = () => {
    if (step === 'players') setStep('mode');
    else if (step === 'difficulty') setStep('players');
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.inner}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>
              {profile?.displayName?.[0]?.toUpperCase() || '?'}
            </Text>
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </Pressable>
        </View>

        {/* Logo */}
        <View style={styles.logoArea}>
          <Text style={styles.logo}>CABO</Text>
          <Text style={styles.subtitle}>THE CARD GAME</Text>
        </View>

        {/* Stats */}
        {profile && (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{profile.gamesPlayed || 0}</Text>
              <Text style={styles.statLabel}>Played</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{profile.gamesWon || 0}</Text>
              <Text style={styles.statLabel}>Won</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                {profile.gamesPlayed
                  ? Math.round((profile.gamesWon / profile.gamesPlayed) * 100) + '%'
                  : '—'}
              </Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </View>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttons}>
          <Pressable
            style={styles.playBtn}
            onPress={() => setShowModeModal(true)}
          >
            <Text style={styles.playBtnText}>🃏  Play Now</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('Rules')}
          >
            <Text style={styles.secondaryBtnText}>📖  How to Play</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.secondaryBtnText}>👤  My Profile</Text>
          </Pressable>
        </View>
      </View>

      {/* ─── Game Mode Modal ─────────────────────────────────────── */}
      <Modal visible={showModeModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            {/* Header */}
            <View style={styles.modalHeader}>
              {step !== 'mode' && (
                <Pressable onPress={handleBack} style={styles.modalBackBtn}>
                  <Text style={styles.modalBackText}>← Back</Text>
                </Pressable>
              )}
              <Text style={styles.modalTitle}>
                {step === 'mode' && 'Select Mode'}
                {step === 'players' && 'Number of Players'}
                {step === 'difficulty' && 'AI Difficulty'}
              </Text>
              <Pressable onPress={resetModal} style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>

            {/* Step indicator */}
            <View style={styles.stepIndicator}>
              {['mode', 'players', ...(selectedMode === 'ai' ? ['difficulty'] : [])].map((s, i) => (
                <View
                  key={s}
                  style={[
                    styles.stepDot,
                    step === s && styles.stepDotActive,
                  ]}
                />
              ))}
            </View>

            {/* ── STEP 1: Mode ── */}
            {step === 'mode' && (
              <View style={styles.optionList}>
                {MODES.map((mode) => (
                  <Pressable
                    key={mode.id}
                    style={styles.optionCard}
                    onPress={() => handleModeSelect(mode.id)}
                  >
                    <Text style={styles.optionLabel}>{mode.label}</Text>
                    <Text style={styles.optionDesc}>{mode.desc}</Text>
                    {(mode.id === 'online' || mode.id === 'create_room') && (
                      <View style={styles.comingSoonBadge}>
                        <Text style={styles.comingSoonText}>Coming Soon</Text>
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            )}

            {/* ── STEP 2: Number of Players ── */}
            {step === 'players' && (
              <View>
                <Text style={styles.stepSubtitle}>
                  {selectedMode === 'ai'
                    ? 'How many players? (includes you + AI)'
                    : 'How many players? (includes all humans)'}
                </Text>
                <View style={styles.playerCountRow}>
                  {[2, 3, 4].map((n) => (
                    <Pressable
                      key={n}
                      style={[
                        styles.countBtn,
                        numPlayers === n && styles.countBtnActive,
                      ]}
                      onPress={() => handleNumPlayers(n)}
                    >
                      <Text style={[
                        styles.countBtnNumber,
                        numPlayers === n && styles.countBtnNumberActive,
                      ]}>
                        {n}
                      </Text>
                      <Text style={[
                        styles.countBtnLabel,
                        numPlayers === n && styles.countBtnLabelActive,
                      ]}>
                        {selectedMode === 'ai'
                          ? `You + ${n - 1} AI`
                          : `${n} Players`}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* ── STEP 3: AI Difficulty ── */}
            {step === 'difficulty' && (
              <View>
                <Text style={styles.stepSubtitle}>
                  Choose difficulty for AI opponents
                </Text>
                <View style={styles.optionList}>
                  {DIFFICULTIES.map((d) => {
                    const colors = {
                      Easy: { bg: '#1a4a2e', border: '#2ecc71', text: '#2ecc71' },
                      Medium: { bg: '#4a3a1a', border: '#f39c12', text: '#f39c12' },
                      Hard: { bg: '#4a1a1a', border: '#e74c3c', text: '#e74c3c' },
                    };
                    const c = colors[d];
                    return (
                      <Pressable
                        key={d}
                        style={[styles.difficultyCard, { backgroundColor: c.bg, borderColor: c.border }]}
                        onPress={() => handleDifficultySelect(d)}
                      >
                        <View>
                          <Text style={[styles.difficultyLabel, { color: c.text }]}>
                            {d === 'Easy' ? '😊 Easy' : d === 'Medium' ? '🤔 Medium' : '😈 Hard'}
                          </Text>
                          <Text style={styles.difficultyDesc}>
                            {d === 'Easy' && 'AI makes random decisions. Great for beginners.'}
                            {d === 'Medium' && 'AI plays smart but makes some mistakes.'}
                            {d === 'Hard' && 'AI plays optimally. Very challenging!'}
                          </Text>
                        </View>
                        <Text style={[styles.difficultyArrow, { color: c.text }]}>›</Text>
                      </Pressable>
                    );
                  })}
                  <Pressable
                    style={[styles.difficultyCard, { backgroundColor: '#1a2a4a', borderColor: '#4a90d9' }]}
                    onPress={() => handleDifficultySelect('mixed')}
                  >
                    <View>
                      <Text style={[styles.difficultyLabel, { color: '#4a90d9' }]}>
                        🎲 Mixed
                      </Text>
                      <Text style={styles.difficultyDesc}>
                        Each AI has a different difficulty level.
                      </Text>
                    </View>
                    <Text style={[styles.difficultyArrow, { color: '#4a90d9' }]}>›</Text>
                  </Pressable>
                </View>
              </View>
            )}

          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d2137' },
  inner: { flex: 1, padding: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  avatarBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#1a3a5c', borderWidth: 2, borderColor: '#f0c040',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#f0c040', fontWeight: '900', fontSize: 18 },
  settingsBtn: { padding: 8 },
  settingsIcon: { fontSize: 24 },
  logoArea: { alignItems: 'center', marginVertical: 28 },
  logo: { fontSize: 64, fontWeight: '900', color: '#f0c040', letterSpacing: 12 },
  subtitle: { color: '#7eb8f7', fontSize: 12, letterSpacing: 6, marginTop: 4 },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: '#132d47', borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: '#2a5a8c', marginBottom: 28,
  },
  statBox: { alignItems: 'center' },
  statValue: { color: '#f0c040', fontSize: 24, fontWeight: '900' },
  statLabel: { color: '#7eb8f7', fontSize: 12, marginTop: 4 },
  buttons: { gap: 12 },
  playBtn: {
    backgroundColor: '#f0c040', borderRadius: 16, padding: 18,
    alignItems: 'center', shadowColor: '#f0c040', shadowOpacity: 0.4,
    shadowRadius: 12, elevation: 6,
  },
  playBtnText: { color: '#1a1a2e', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  secondaryBtn: {
    borderWidth: 1.5, borderColor: '#2a5a8c', borderRadius: 16,
    padding: 16, alignItems: 'center', backgroundColor: '#132d47',
  },
  secondaryBtnText: { color: '#e0e8ff', fontSize: 16, fontWeight: '600' },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#0d2137', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: '#2a5a8c',
    minHeight: '55%',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 8,
  },
  modalBackBtn: { padding: 4 },
  modalBackText: { color: '#7eb8f7', fontSize: 14 },
  modalTitle: { color: '#f0c040', fontSize: 20, fontWeight: '900', flex: 1, textAlign: 'center' },
  modalCloseBtn: { padding: 4 },
  modalCloseText: { color: '#7eb8f7', fontSize: 18 },
  stepIndicator: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 20 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2a5a8c' },
  stepDotActive: { backgroundColor: '#f0c040', width: 20 },

  // Mode options
  optionList: { gap: 10 },
  optionCard: {
    backgroundColor: '#132d47', borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: '#2a5a8c', flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
  },
  optionLabel: { color: '#e0e8ff', fontSize: 16, fontWeight: '700' },
  optionDesc: { color: '#7eb8f7', fontSize: 12, marginTop: 2 },
  comingSoonBadge: {
    backgroundColor: '#1a3a5c', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  comingSoonText: { color: '#7eb8f7', fontSize: 10, fontWeight: '600' },

  // Player count
  stepSubtitle: { color: '#7eb8f7', fontSize: 14, textAlign: 'center', marginBottom: 20 },
  playerCountRow: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  countBtn: {
    width: 90, height: 90, borderRadius: 16,
    backgroundColor: '#132d47', borderWidth: 2, borderColor: '#2a5a8c',
    alignItems: 'center', justifyContent: 'center',
  },
  countBtnActive: { borderColor: '#f0c040', backgroundColor: 'rgba(240,192,64,0.12)' },
  countBtnNumber: { color: '#e0e8ff', fontSize: 32, fontWeight: '900' },
  countBtnNumberActive: { color: '#f0c040' },
  countBtnLabel: { color: '#7eb8f7', fontSize: 10, marginTop: 2, textAlign: 'center' },
  countBtnLabelActive: { color: '#f0c040' },

  // Difficulty
  difficultyCard: {
    borderRadius: 14, padding: 16, borderWidth: 1.5,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 10,
  },
  difficultyLabel: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  difficultyDesc: { color: '#b0c8e8', fontSize: 12, maxWidth: '90%' },
  difficultyArrow: { fontSize: 24, fontWeight: '700' },
});