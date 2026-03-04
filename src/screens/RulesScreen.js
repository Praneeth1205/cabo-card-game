import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const RULES = [
  { emoji: '🎯', title: 'Goal', body: 'Have the lowest total card value when CABO is called.' },
  { emoji: '🔍', title: 'Start', body: 'Each player gets 4 face-down cards. Peek at 2 of yours before play begins.' },
  { emoji: '🔄', title: 'Your Turn', body: 'Draw from the draw pile or take the top discard card. Then either swap it with one of your cards, or discard it.' },
  { emoji: '📣', title: 'Calling CABO', body: 'When you think you have the lowest score, call CABO! Your opponent gets one final turn.' },
  { emoji: '🏆', title: 'Winning', body: 'Reveal all cards. Lowest total wins! If the CABO caller doesn\'t have the lowest score, they get a +10 penalty.' },
];

const ABILITIES = [
  { cards: '7 – 8', icon: '👁', label: 'Peek', desc: 'Look at one of your own face-down cards.' },
  { cards: '9 – 10', icon: '🕵️', label: 'Spy', desc: "Peek at one of your opponent's cards." },
  { cards: 'J – Q', icon: '🔀', label: 'Swap', desc: 'Blindly swap one of your cards with your opponent.' },
  { cards: 'K', icon: '👑', label: 'Spy & Swap', desc: "Peek at an opponent's card, then optionally swap it." },
];

export default function RulesScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>How to Play</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Rules */}
        <Text style={styles.sectionTitle}>THE RULES</Text>
        {RULES.map((r) => (
          <View key={r.title} style={styles.ruleCard}>
            <Text style={styles.ruleEmoji}>{r.emoji}</Text>
            <View style={styles.ruleText}>
              <Text style={styles.ruleTitle}>{r.title}</Text>
              <Text style={styles.ruleBody}>{r.body}</Text>
            </View>
          </View>
        ))}

        {/* Special Cards */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>SPECIAL CARDS</Text>
        <Text style={styles.specialSubtitle}>Discard these cards to activate their ability:</Text>
        {ABILITIES.map((a) => (
          <View key={a.label} style={styles.abilityCard}>
            <View style={styles.abilityBadge}>
              <Text style={styles.abilityCards}>{a.cards}</Text>
            </View>
            <Text style={styles.abilityIcon}>{a.icon}</Text>
            <View style={styles.abilityText}>
              <Text style={styles.abilityLabel}>{a.label}</Text>
              <Text style={styles.abilityDesc}>{a.desc}</Text>
            </View>
          </View>
        ))}

        {/* Card Values */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>CARD VALUES</Text>
        <View style={styles.valuesBox}>
          <Text style={styles.valueRow}>A = 1 point</Text>
          <Text style={styles.valueRow}>2 – 10 = face value</Text>
          <Text style={styles.valueRow}>J = 11 · Q = 12 · K = 13</Text>
        </View>

        <Pressable style={styles.playBtn} onPress={() => navigation.navigate('Game')}>
          <Text style={styles.playBtnText}>🃏  Play Now</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d2137' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, paddingBottom: 12 },
  backBtn: { padding: 8 },
  backBtnText: { color: '#7eb8f7', fontSize: 15 },
  headerTitle: { color: '#f0c040', fontSize: 20, fontWeight: '900' },
  scroll: { padding: 24, paddingTop: 8 },
  sectionTitle: { color: '#7eb8f7', fontSize: 11, fontWeight: '700', letterSpacing: 3, marginBottom: 12 },
  ruleCard: {
    flexDirection: 'row', backgroundColor: '#132d47', borderRadius: 14,
    padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#2a5a8c', alignItems: 'flex-start',
  },
  ruleEmoji: { fontSize: 28, marginRight: 14 },
  ruleText: { flex: 1 },
  ruleTitle: { color: '#f0c040', fontSize: 15, fontWeight: '800', marginBottom: 4 },
  ruleBody: { color: '#b0c8e8', fontSize: 14, lineHeight: 20 },
  specialSubtitle: { color: '#7eb8f7', fontSize: 13, marginBottom: 12 },
  abilityCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#132d47',
    borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#2a5a8c',
  },
  abilityBadge: {
    backgroundColor: '#0d2137', borderRadius: 8, borderWidth: 1,
    borderColor: '#f0c040', paddingHorizontal: 8, paddingVertical: 4, marginRight: 10,
  },
  abilityCards: { color: '#f0c040', fontWeight: '900', fontSize: 13 },
  abilityIcon: { fontSize: 22, marginRight: 10 },
  abilityText: { flex: 1 },
  abilityLabel: { color: '#e0e8ff', fontWeight: '700', fontSize: 14, marginBottom: 2 },
  abilityDesc: { color: '#7eb8f7', fontSize: 13, lineHeight: 18 },
  valuesBox: {
    backgroundColor: '#132d47', borderRadius: 14, padding: 18,
    borderWidth: 1, borderColor: '#2a5a8c', gap: 6, marginBottom: 24,
  },
  valueRow: { color: '#b0c8e8', fontSize: 14 },
  playBtn: {
    backgroundColor: '#f0c040', borderRadius: 16, padding: 18,
    alignItems: 'center', marginBottom: 24,
  },
  playBtnText: { color: '#1a1a2e', fontSize: 18, fontWeight: '900' },
});