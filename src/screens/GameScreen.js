import React, { useReducer, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable,
  Modal, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Card from '../components/Card';
import { gameReducer, createInitialState, PHASES } from '../game/gameReducer';
import { useAuth } from '../context/AuthContext';
import { Sounds } from '../utils/sounds';

const DIFFICULTY_COLORS = {
  easy: '#2ecc71',
  medium: '#f39c12',
  hard: '#e74c3c',
};

export default function GameScreen({ navigation, route }) {
  const { mode = 'ai', numPlayers = 4, difficulty = 'mixed' } = route.params || {};
  const { recordGameResult } = useAuth();

  const [state, dispatch] = useReducer(
    gameReducer,
    { numPlayers, difficulty, mode },
    createInitialState
  );

  const [selectedMyCard, setSelectedMyCard] = useState(null);
  const [selectedOpponentPlayer, setSelectedOpponentPlayer] = useState(null);
  const [selectedOpponentCard, setSelectedOpponentCard] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const [slideInCard, setSlideInCard] = useState(false);
  const [flyOutCard, setFlyOutCard] = useState(false);
  const [resultRecorded, setResultRecorded] = useState(false);

  const players = state.activePlayers || [];
  const isPassAndPlay = mode === 'pass_play';
  const isPeekPhase = state.phase === PHASES.PEEK;
  const isPeekPass = state.phase === PHASES.PEEK_PASS;
  const isPassPhone = state.phase === PHASES.PASS_PHONE;
  const isPlayerTurn = state.phase === PHASES.PLAYER_TURN;
  const isDrawChoice = state.phase === PHASES.DRAW_CHOICE;
  const isAbility = state.phase === PHASES.ABILITY;
  const isGameOver = state.phase === PHASES.GAME_OVER;
  const discardTop = state.discardPile[state.discardPile.length - 1];
  const currentPlayer = state.activePlayers?.[state.currentPlayer];
  const peekingPlayer = state.activePlayers?.[state.peekingPlayer];

  // Auto trigger AI turn
  useEffect(() => {
    if (state.phase === PHASES.AI_TURN) {
      const t = setTimeout(() => dispatch({ type: 'AI_TAKE_TURN' }), 1500);
      return () => clearTimeout(t);
    }
    if (state.phase === PHASES.GAME_OVER && !state.scores) {
      const t = setTimeout(() => dispatch({ type: 'REVEAL_ALL' }), 800);
      return () => clearTimeout(t);
    }
  }, [state.phase, state.currentPlayer]);

  // Flip peeked cards back after 2 seconds
  useEffect(() => {
    if (!state.peekFlipBack) return;
    const t = setTimeout(() => {
      if (state.peekOwner && state.peekOwner !== 'player') {
        dispatch({ type: 'FLIP_BACK_ABILITY' });
      } else {
        dispatch({ type: 'FLIP_BACK_PEEK' });
      }
    }, 2000);
    return () => clearTimeout(t);
  }, [state.peekFlipBack, state.peekCardIndex]);

  // Slide in drawn card
  useEffect(() => {
    if (state.drawnCard) setSlideInCard(true);
  }, [state.drawnCard]);

  // Record game result + play win/lose sound
  useEffect(() => {
    if (
      state.phase === PHASES.GAME_OVER &&
      state.scores &&
      state.winner !== null &&
      !resultRecorded
    ) {
      setResultRecorded(true);
      if (!isPassAndPlay) recordGameResult(state.winner === 0);
      if (isPassAndPlay || state.winner === 0) {
        Sounds.win();
      } else {
        Sounds.lose();
      }
    }
  }, [state.phase, state.scores, state.winner]);

  // ─── PEEK PASS SCREEN ─────────────────────────────────────────────────────
  if (isPeekPass) {
    const nextPeekingPlayer = state.activePlayers?.[state.peekOrder?.[state.peekOrderIndex]];
    const allPeeked = !nextPeekingPlayer;

    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.passPhoneScreen}>
          <Text style={styles.passPhoneEmoji}>👀</Text>
          <Text style={styles.passPhoneTitle}>
            {allPeeked ? 'All Done!' : 'Pass the Phone'}
          </Text>
          <Text style={styles.passPhoneSubtitle}>
            {allPeeked ? 'Everyone has seen their cards' : 'Hand the phone to'}
          </Text>
          {!allPeeked && (
            <Text style={styles.passPhonePlayerName}>
              {nextPeekingPlayer?.name}
            </Text>
          )}
          <Text style={styles.passPhoneHint}>
            {allPeeked
              ? 'Game is about to start!'
              : "Don't peek at other players' cards!"}
          </Text>
          <Pressable
            style={styles.passPhoneBtn}
            onPress={() => {
              Sounds.passPhone();
              dispatch({ type: 'CONFIRM_PEEK_PASS' });
            }}
          >
            <Text style={styles.passPhoneBtnText}>
              {allPeeked
                ? 'Start Game! 🃏'
                : `I'm ${nextPeekingPlayer?.name} — Ready! ✓`}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ─── PASS PHONE SCREEN ────────────────────────────────────────────────────
  if (isPassPhone) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.passPhoneScreen}>
          <Text style={styles.passPhoneEmoji}>📱</Text>
          <Text style={styles.passPhoneTitle}>Pass the Phone</Text>
          <Text style={styles.passPhoneSubtitle}>Hand the phone to</Text>
          <Text style={styles.passPhonePlayerName}>{currentPlayer?.name}</Text>
          <Text style={styles.passPhoneHint}>Don't let others see your cards!</Text>
          <Pressable
            style={styles.passPhoneBtn}
            onPress={() => {
              Sounds.passPhone();
              dispatch({ type: 'CONFIRM_PASS' });
            }}
          >
            <Text style={styles.passPhoneBtnText}>
              I'm {currentPlayer?.name} — Ready! ✓
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const handleMyCardPress = (index) => {
    if (isPeekPhase) {
      Sounds.cardFlip();
      dispatch({ type: 'PEEK_CARD', index });
      return;
    }
    if (isDrawChoice) {
      Sounds.cardSwap();
      dispatch({ type: 'SWAP_CARD', index });
      setSelectedMyCard(null);
      return;
    }
    if (isAbility) {
      const ability = state.abilityCard?.ability;
      if (ability === 'peek') {
        Sounds.cardFlip();
        dispatch({ type: 'USE_ABILITY', abilityType: 'peek', targetIndex: index });
      } else if (ability === 'swap' || ability === 'spy_swap') {
        if (selectedOpponentPlayer !== null && selectedOpponentCard !== null) {
          Sounds.cardSwap();
          dispatch({
            type: 'USE_ABILITY',
            abilityType: 'swap',
            targetPlayer: selectedOpponentPlayer,
            targetIndex: index,
            secondTargetPlayer: selectedOpponentPlayer,
            secondTargetIndex: selectedOpponentCard,
          });
          setSelectedMyCard(null);
          setSelectedOpponentPlayer(null);
          setSelectedOpponentCard(null);
        } else {
          Sounds.buttonTap();
          setSelectedMyCard(index);
        }
      }
    }
  };

  const handleOpponentCardPress = (playerIndex, cardIndex) => {
    if (!isAbility) return;
    const ability = state.abilityCard?.ability;
    if (ability === 'spy' || ability === 'spy_swap') {
      Sounds.cardFlip();
      dispatch({
        type: 'USE_ABILITY',
        abilityType: 'spy',
        targetPlayer: playerIndex,
        targetIndex: cardIndex,
      });
    } else if (ability === 'swap') {
      if (selectedMyCard !== null) {
        Sounds.cardSwap();
        dispatch({
          type: 'USE_ABILITY',
          abilityType: 'swap',
          targetPlayer: playerIndex,
          targetIndex: selectedMyCard,
          secondTargetPlayer: playerIndex,
          secondTargetIndex: cardIndex,
        });
        setSelectedMyCard(null);
        setSelectedOpponentPlayer(null);
        setSelectedOpponentCard(null);
      } else {
        Sounds.buttonTap();
        setSelectedOpponentPlayer(playerIndex);
        setSelectedOpponentCard(cardIndex);
      }
    }
  };

  const handleDiscard = () => {
    Sounds.cardDiscard();
    setFlyOutCard(true);
    setTimeout(() => {
      dispatch({ type: 'DISCARD_DRAWN' });
      setFlyOutCard(false);
      setSlideInCard(false);
    }, 450);
  };

  const getMyCardGlow = (index) => {
    if (isPeekPhase) return true;
    if (isDrawChoice) return true;
    if (isAbility) {
      const ab = state.abilityCard?.ability;
      if (ab === 'peek' || ab === 'swap' || ab === 'spy_swap') return true;
    }
    if (index === selectedMyCard) return true;
    return false;
  };

  const getOpponentCardGlow = (playerIndex, cardIndex) => {
    if (isAbility) {
      const ab = state.abilityCard?.ability;
      if (ab === 'spy' || ab === 'swap' || ab === 'spy_swap') return true;
    }
    if (playerIndex === selectedOpponentPlayer && cardIndex === selectedOpponentCard) return true;
    return false;
  };

  const bottomPlayerIndex = isPeekPhase ? state.peekingPlayer : state.currentPlayer;
  const bottomHand = state.hands[bottomPlayerIndex];
  const bottomPlayer = state.activePlayers?.[bottomPlayerIndex];

  // ─── OPPONENT HAND ─────────────────────────────────────────────────────────
  const OpponentHand = ({ playerIndex, position }) => {
    const player = players[playerIndex];
    const hand = state.hands[playerIndex];
    const isActive = isPeekPhase
      ? state.peekingPlayer === playerIndex
      : state.currentPlayer === playerIndex;
    const isLeft = position === 'left';
    const isRight = position === 'right';
    if (!player || !hand) return null;

    return (
      <View style={[
        styles.opponentContainer,
        position === 'top' && styles.opponentTop,
        isLeft && styles.opponentLeft,
        isRight && styles.opponentRight,
        isActive && styles.opponentActive,
      ]}>
        <View style={styles.opponentLabelRow}>
          <Text style={styles.opponentName}>{player.name}</Text>
          {!player.isHuman && (
            <View style={[
              styles.difficultyBadge,
              { backgroundColor: DIFFICULTY_COLORS[player.difficulty] },
            ]}>
              <Text style={styles.difficultyText}>{player.difficulty}</Text>
            </View>
          )}
          {isActive && <Text style={styles.activeDot}>●</Text>}
        </View>
        <View style={[
          styles.opponentCards,
          (isLeft || isRight) && styles.opponentCardsVertical,
        ]}>
          {hand.map((card, i) => (
            <Card
              key={card.id + i}
              card={card}
              onPress={() => handleOpponentCardPress(playerIndex, i)}
              disabled={!isAbility}
              glowing={getOpponentCardGlow(playerIndex, i)}
              small
            />
          ))}
        </View>
        {state.scores && (
          <View style={[
            styles.opponentScoreBadge,
            state.winner === playerIndex && styles.opponentScoreWinner,
          ]}>
            <Text style={styles.opponentScoreText}>
              {state.scores[playerIndex]} pts
            </Text>
          </View>
        )}
      </View>
    );
  };

  // ─── ROTATED LAYOUT ────────────────────────────────────────────────────────
  const renderOpponents = () => {
    const count = players.length;
    const cp = isPeekPhase ? state.peekingPlayer : state.currentPlayer;

    const opponents = [];
    for (let i = 1; i < count; i++) {
      opponents.push((cp + i) % count);
    }

    if (count === 2) {
      return (
        <>
          <OpponentHand playerIndex={opponents[0]} position="top" />
          <View style={styles.middleRow}>
            <View style={styles.tableFullWidth}>{renderTable()}</View>
          </View>
        </>
      );
    }

    if (count === 3) {
      return (
        <>
          <OpponentHand playerIndex={opponents[0]} position="top" />
          <View style={styles.middleRow}>
            <OpponentHand playerIndex={opponents[1]} position="left" />
            <View style={styles.table}>{renderTable()}</View>
          </View>
        </>
      );
    }

    return (
      <>
        <OpponentHand playerIndex={opponents[1]} position="top" />
        <View style={styles.middleRow}>
          <OpponentHand playerIndex={opponents[0]} position="left" />
          <View style={styles.table}>{renderTable()}</View>
          <OpponentHand playerIndex={opponents[2]} position="right" />
        </View>
      </>
    );
  };

  // ─── CENTER TABLE ──────────────────────────────────────────────────────────
  const renderTable = () => (
    <>
      <View style={styles.pilesRow}>
        <View style={styles.pileContainer}>
          <Text style={styles.pileLabel}>Draw</Text>
          <Pressable
            onPress={() => {
              if (isPlayerTurn) {
                Sounds.cardDraw();
                dispatch({ type: 'DRAW_FROM_PILE' });
              }
            }}
            disabled={!isPlayerTurn}
          >
            <View style={[styles.pile, isPlayerTurn && styles.pileGlow]}>
              <Text style={styles.pileCount}>{state.drawPile.length}</Text>
              <Text style={styles.pileIcon}>🂠</Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.pileContainer}>
          <Text style={styles.pileLabel}>Discard</Text>
          <Pressable
            onPress={() => {
              if (isPlayerTurn) {
                Sounds.cardDraw();
                dispatch({ type: 'TAKE_DISCARD' });
              }
            }}
            disabled={!isPlayerTurn || !discardTop}
          >
            <View style={[styles.pile, styles.discardPile, isPlayerTurn && styles.pileGlow]}>
              {discardTop ? (
                <>
                  <Text style={[
                    styles.discardRank,
                    (discardTop.suit === '♥' || discardTop.suit === '♦') && styles.red,
                  ]}>
                    {discardTop.rank}
                  </Text>
                  <Text style={styles.discardSuit}>{discardTop.suit}</Text>
                </>
              ) : <Text style={{ color: '#7eb8f7' }}>—</Text>}
            </View>
          </Pressable>
        </View>
      </View>

      <Text style={styles.messageText}>{state.message}</Text>

      {state.drawnCard && (
        <View style={styles.drawnCardArea}>
          <Card
            card={state.drawnCard}
            disabled
            animateSlideIn={slideInCard}
            animateFlyOut={flyOutCard}
          />
          <Pressable style={styles.discardBtn} onPress={handleDiscard}>
            <Text style={styles.discardBtnText}>Discard</Text>
          </Pressable>
          <Text style={styles.orText}>or tap your card</Text>
        </View>
      )}

      {isAbility && (
        <Pressable
          style={styles.skipBtn}
          onPress={() => {
            Sounds.buttonTap();
            dispatch({ type: 'SKIP_ABILITY' });
          }}
        >
          <Text style={styles.skipBtnText}>Skip</Text>
        </Pressable>
      )}
    </>
  );

  // ─── GAME OVER MODAL ───────────────────────────────────────────────────────
  const GameOverModal = () => {
    if (!state.scores) return null;
    const rankEmojis = ['🥇', '🥈', '🥉', '4️⃣'];
    const rankings = [...players]
      .map((player, pi) => ({ player, pi, score: state.scores[pi] }))
      .sort((a, b) => a.score - b.score);

    return (
      <Modal visible={isGameOver && !!state.scores} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.gameOverScroll}>
            <View style={styles.gameOverBox}>

              <Text style={styles.winnerText}>
                {isPassAndPlay
                  ? `🎉 ${players[state.winner]?.name} Wins!`
                  : state.winner === 0
                    ? '🎉 You Win!'
                    : `🏆 ${players[state.winner]?.name} Wins!`}
              </Text>

              {state.caboCaller !== null && (
                <Text style={styles.caboCallerText}>
                  {players[state.caboCaller]?.name} called CABO
                </Text>
              )}

              {rankings.map(({ player, pi, score }, rankIndex) => (
                <View key={pi} style={[
                  styles.resultRow,
                  state.winner === pi && styles.resultRowWinner,
                ]}>
                  <View style={styles.resultTopRow}>
                    <View style={styles.resultLeftInfo}>
                      <Text style={styles.resultRank}>{rankEmojis[rankIndex] ?? '—'}</Text>
                      <View>
                        <Text style={styles.resultName}>{player?.name ?? 'Player'}</Text>
                        {player && !player.isHuman && (
                          <Text style={[
                            styles.resultDifficulty,
                            { color: DIFFICULTY_COLORS[player.difficulty] },
                          ]}>
                            {player.difficulty}
                          </Text>
                        )}
                      </View>
                    </View>
                    <View style={[
                      styles.totalScoreBadge,
                      state.winner === pi && styles.totalScoreBadgeWinner,
                    ]}>
                      <Text style={[
                        styles.totalScoreText,
                        state.winner === pi && styles.totalScoreTextWinner,
                      ]}>
                        {score} pts
                      </Text>
                    </View>
                  </View>

                  <View style={styles.resultCards}>
                    {state.hands[pi]?.map((card, i) => (
                      <View key={i} style={styles.resultCardWrapper}>
                        <Card card={{ ...card, faceUp: true }} disabled small />
                        <Text style={[
                          styles.resultCardValue,
                          card.value >= 10 && styles.cardValueHigh,
                          card.value <= 3 && styles.cardValueLow,
                        ]}>
                          {card.value}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}

              <Pressable
                style={styles.playAgainBtn}
                onPress={() => {
                  Sounds.buttonTap();
                  setResultRecorded(false);
                  dispatch({ type: 'NEW_GAME', config: { numPlayers, difficulty, mode } });
                }}
              >
                <Text style={styles.playAgainBtnText}>🃏 Play Again</Text>
              </Pressable>
              <Pressable
                style={styles.homeBtn}
                onPress={() => {
                  Sounds.buttonTap();
                  navigation.goBack();
                }}
              >
                <Text style={styles.homeBtnText}>Back to Home</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            Sounds.buttonTap();
            navigation.goBack();
          }}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>CABO</Text>
        <Pressable
          onPress={() => {
            Sounds.buttonTap();
            setShowRules(true);
          }}
          style={styles.rulesBtn}
        >
          <Text style={styles.rulesBtnText}>?</Text>
        </Pressable>
      </View>

      {renderOpponents()}

      <View style={styles.playerArea}>
        <View style={styles.playerLabelRow}>
          <Text style={styles.playerLabel}>
            {isPeekPhase
              ? `👀 ${bottomPlayer?.name}: Peek 2 cards (${state.peekCount}/2)`
              : isPassAndPlay
                ? `⭐ ${currentPlayer?.name}'s Turn`
                : state.currentPlayer === 0 ? '⭐ Your Turn' : 'Your Hand'}
          </Text>
          {isPlayerTurn && !state.lastRound && (
            <Pressable
              style={styles.caboBtn}
              onPress={() => {
                Sounds.cabo();
                dispatch({ type: 'CALL_CABO' });
              }}
            >
              <Text style={styles.caboBtnText}>📣 CABO</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.handRow}>
          {bottomHand?.map((card, i) => (
            <Card
              key={card.id + i}
              card={card}
              onPress={() => handleMyCardPress(i)}
              disabled={state.phase === PHASES.AI_TURN || isGameOver}
              glowing={getMyCardGlow(i)}
            />
          ))}
        </View>
      </View>

      <GameOverModal />

      <Modal visible={showRules} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.gameOverBox, { maxHeight: '80%' }]}>
            <Text style={styles.winnerText}>How to Play</Text>
            <ScrollView>
              <Text style={styles.rulesText}>
                🎯 Goal: Lowest total when CABO is called.{'\n\n'}
                {isPassAndPlay
                  ? `📱 Pass & Play: ${players.length} players take turns passing the phone.`
                  : `👥 ${players.length} Players: You vs ${players.length - 1} AI opponent${players.length > 2 ? 's' : ''}.`
                }{'\n\n'}
                🔍 Start: Each player peeks at 2 of their cards — memorise them!{'\n\n'}
                🔄 Your turn: Draw or take discard, then swap or discard it.{'\n\n'}
                📣 Call CABO when you think you have the lowest score.{'\n\n'}
                ✨ Special cards:{'\n'}
                • 7–8: Peek your own card{'\n'}
                • 9–10: Spy on any opponent{'\n'}
                • J–Q: Swap with any opponent{'\n'}
                • K: Peek then swap{'\n\n'}
                🏆 Lowest score wins!
              </Text>
            </ScrollView>
            <Pressable
              style={styles.playAgainBtn}
              onPress={() => {
                Sounds.buttonTap();
                setShowRules(false);
              }}
            >
              <Text style={styles.playAgainBtnText}>Got it!</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d2137' },
  passPhoneScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  passPhoneEmoji: { fontSize: 72, marginBottom: 16 },
  passPhoneTitle: { fontSize: 32, fontWeight: '900', color: '#f0c040', letterSpacing: 2, marginBottom: 12 },
  passPhoneSubtitle: { color: '#7eb8f7', fontSize: 18, marginBottom: 8 },
  passPhonePlayerName: { fontSize: 36, fontWeight: '900', color: '#e0e8ff', marginBottom: 16 },
  passPhoneHint: { color: '#4a7aaa', fontSize: 14, marginBottom: 40, textAlign: 'center', fontStyle: 'italic' },
  passPhoneBtn: { backgroundColor: '#f0c040', borderRadius: 20, paddingHorizontal: 32, paddingVertical: 16, shadowColor: '#f0c040', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 },
  passPhoneBtnText: { color: '#1a1a2e', fontSize: 18, fontWeight: '900' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  backBtn: { padding: 8 },
  backBtnText: { color: '#7eb8f7', fontSize: 14 },
  title: { fontSize: 24, fontWeight: '900', color: '#f0c040', letterSpacing: 6 },
  rulesBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#4a90d9', alignItems: 'center', justifyContent: 'center' },
  rulesBtnText: { color: '#4a90d9', fontWeight: '700', fontSize: 14 },
  opponentContainer: { padding: 6, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  opponentTop: { alignItems: 'center', marginHorizontal: 8, marginBottom: 4 },
  opponentLeft: { justifyContent: 'center', marginRight: 4, maxWidth: 90 },
  opponentRight: { justifyContent: 'center', marginLeft: 4, maxWidth: 90 },
  opponentActive: { borderColor: '#f0c040', backgroundColor: 'rgba(240,192,64,0.08)' },
  opponentLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4, flexWrap: 'wrap', justifyContent: 'center' },
  opponentName: { color: '#e0e8ff', fontSize: 10, fontWeight: '700' },
  difficultyBadge: { borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2 },
  difficultyText: { color: '#fff', fontSize: 8, fontWeight: '900', textTransform: 'uppercase' },
  activeDot: { color: '#f0c040', fontSize: 10 },
  opponentCards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  opponentCardsVertical: { flexDirection: 'column', alignItems: 'center' },
  opponentScoreBadge: { marginTop: 4, backgroundColor: '#1a3a5c', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'center' },
  opponentScoreWinner: { backgroundColor: '#f0c040' },
  opponentScoreText: { color: '#e0e8ff', fontSize: 10, fontWeight: '700' },
  middleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  table: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tableFullWidth: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pilesRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  pileContainer: { alignItems: 'center' },
  pileLabel: { color: '#7eb8f7', fontSize: 10, marginBottom: 3 },
  pile: { width: 56, height: 78, borderRadius: 8, backgroundColor: '#1a3a5c', borderWidth: 2, borderColor: '#2a5a8c', alignItems: 'center', justifyContent: 'center' },
  discardPile: { backgroundColor: '#fff', borderColor: '#e8dcc8' },
  pileGlow: { borderColor: '#f39c12', shadowColor: '#f39c12', shadowOpacity: 0.8, shadowRadius: 8, elevation: 8 },
  pileCount: { color: '#7eb8f7', fontSize: 16, fontWeight: '700' },
  pileIcon: { fontSize: 24, color: '#2a5a8c' },
  discardRank: { fontSize: 16, fontWeight: '800', color: '#1a1a2e' },
  discardSuit: { fontSize: 20 },
  red: { color: '#c0392b' },
  messageText: { color: '#e0e8ff', fontSize: 11, textAlign: 'center', lineHeight: 16, marginVertical: 4, paddingHorizontal: 8 },
  drawnCardArea: { alignItems: 'center', marginTop: 4 },
  discardBtn: { marginTop: 4, backgroundColor: '#c0392b', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  discardBtnText: { color: '#fff', fontWeight: '700', fontSize: 11 },
  orText: { color: '#7eb8f7', fontSize: 9, marginTop: 2 },
  skipBtn: { backgroundColor: '#34495e', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14, marginTop: 4 },
  skipBtnText: { color: '#bdc3c7', fontSize: 11 },
  playerArea: { paddingHorizontal: 12, paddingBottom: 8 },
  playerLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  playerLabel: { color: '#f0c040', fontSize: 13, fontWeight: '700', flex: 1, flexWrap: 'wrap' },
  handRow: { flexDirection: 'row', justifyContent: 'center' },
  caboBtn: { backgroundColor: '#f39c12', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  caboBtnText: { color: '#1a1a2e', fontSize: 13, fontWeight: '900' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center' },
  gameOverScroll: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  gameOverBox: { backgroundColor: '#0d2137', borderRadius: 24, padding: 20, borderWidth: 2, borderColor: '#2a5a8c' },
  winnerText: { fontSize: 26, fontWeight: '900', color: '#f0c040', textAlign: 'center', marginBottom: 4 },
  caboCallerText: { color: '#7eb8f7', fontSize: 12, textAlign: 'center', marginBottom: 16 },
  resultRow: { backgroundColor: '#132d47', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#2a5a8c' },
  resultRowWinner: { borderColor: '#f0c040', backgroundColor: 'rgba(240,192,64,0.08)' },
  resultTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  resultLeftInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultRank: { fontSize: 20 },
  resultName: { color: '#e0e8ff', fontSize: 14, fontWeight: '700' },
  resultDifficulty: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  totalScoreBadge: { backgroundColor: '#1a3a5c', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: '#2a5a8c' },
  totalScoreBadgeWinner: { backgroundColor: '#f0c040', borderColor: '#f0c040' },
  totalScoreText: { color: '#e0e8ff', fontSize: 14, fontWeight: '900' },
  totalScoreTextWinner: { color: '#1a1a2e' },
  resultCards: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  resultCardWrapper: { alignItems: 'center' },
  resultCardValue: { color: '#e0e8ff', fontSize: 12, fontWeight: '700', marginTop: 4 },
  cardValueHigh: { color: '#e74c3c' },
  cardValueLow: { color: '#2ecc71' },
  playAgainBtn: { marginTop: 16, backgroundColor: '#f39c12', borderRadius: 25, padding: 14, alignItems: 'center' },
  playAgainBtnText: { color: '#1a1a2e', fontSize: 16, fontWeight: '900' },
  homeBtn: { marginTop: 8, padding: 10, alignItems: 'center' },
  homeBtnText: { color: '#7eb8f7', fontSize: 13, textDecorationLine: 'underline' },
  rulesText: { color: '#e0e8ff', fontSize: 13, lineHeight: 20 },
});