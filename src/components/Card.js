import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

const CARD_W = 64;
const CARD_H = 90;
const DURATION = 400;

export default function Card({
  card, onPress, disabled, glowing, small,
  animateSlideIn, animateFlyOut, animateSwap, swapDirection,
  onAnimationComplete,
}) {
  const flipAnim = useRef(new Animated.Value(card?.faceUp ? 1 : 0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const slideX = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  // Flip animation when faceUp changes
  useEffect(() => {
    Animated.spring(flipAnim, {
      toValue: card?.faceUp ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();
  }, [card?.faceUp]);

  // Slide in from draw pile (left side)
  useEffect(() => {
    if (!animateSlideIn) return;
    slideX.setValue(-200);
    opacity.setValue(0);
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 0,
        duration: DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: DURATION * 0.6,
        useNativeDriver: true,
      }),
    ]).start(() => onAnimationComplete?.());
  }, [animateSlideIn]);

  // Fly out to discard pile (right side)
  useEffect(() => {
    if (!animateFlyOut) return;
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 200,
        duration: DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(slideY, {
        toValue: -30,
        duration: DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      slideX.setValue(0);
      slideY.setValue(0);
      opacity.setValue(1);
      onAnimationComplete?.();
    });
  }, [animateFlyOut]);

  // Swap animation
  useEffect(() => {
    if (!animateSwap) return;
    const toX = swapDirection === 'up' ? 0 : 0;
    const toY = swapDirection === 'up' ? -120 : 120;
    Animated.sequence([
      // Move card up/down
      Animated.timing(slideY, {
        toValue: toY,
        duration: DURATION,
        useNativeDriver: true,
      }),
      // Bounce back
      Animated.spring(slideY, {
        toValue: 0,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }),
    ]).start(() => onAnimationComplete?.());
  }, [animateSwap]);

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['180deg', '90deg', '0deg'],
  });
  const backRotate = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '90deg', '180deg'],
  });

  const isRed = card?.suit === '♥' || card?.suit === '♦';
  const w = small ? CARD_W * 0.8 : CARD_W;
  const h = small ? CARD_H * 0.8 : CARD_H;

  return (
    <Pressable
      onPress={!disabled ? onPress : undefined}
      onPressIn={() => !disabled && Animated.spring(scaleAnim, { toValue: 0.93, useNativeDriver: true }).start()}
      onPressOut={() => !disabled && Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start()}
      style={{ width: w, height: h, margin: 4 }}
    >
      <Animated.View style={{
        transform: [
          { scale: scaleAnim },
          { translateX: slideX },
          { translateY: slideY },
        ],
        opacity,
      }}>
        {/* Front */}
        <Animated.View style={[
          styles.card, styles.front,
          { width: w, height: h, transform: [{ rotateY: frontRotate }] },
          glowing && styles.glowing,
        ]}>
          <Text style={[styles.rankTop, isRed && styles.red]}>{card?.rank}</Text>
          <Text style={[styles.suit, isRed && styles.red]}>{card?.suit}</Text>
          <Text style={[styles.rankBottom, isRed && styles.red]}>{card?.rank}</Text>
          {card?.ability && (
            <View style={styles.abilityBadge}>
              <Text style={styles.abilityText}>✦</Text>
            </View>
          )}
        </Animated.View>

        {/* Back */}
        <Animated.View style={[
          styles.card, styles.back,
          { width: w, height: h, transform: [{ rotateY: backRotate }] },
          glowing && styles.glowing,
        ]}>
          <View style={styles.backPattern}>
            {Array.from({ length: 12 }).map((_, i) => (
              <Text key={i} style={styles.backDiamond}>◆</Text>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    position: 'absolute',
    backfaceVisibility: 'hidden',
    justifyContent: 'space-between',
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  front: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e8dcc8',
  },
  back: {
    backgroundColor: '#1a3a5c',
    borderWidth: 1.5,
    borderColor: '#2a5a8c',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPattern: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    opacity: 0.3,
    justifyContent: 'center',
  },
  backDiamond: { color: '#a0c4ff', fontSize: 12, margin: 2 },
  rankTop: { fontSize: 14, fontWeight: '800', color: '#1a1a2e' },
  rankBottom: {
    fontSize: 14, fontWeight: '800', color: '#1a1a2e',
    alignSelf: 'flex-end',
    transform: [{ rotate: '180deg' }],
  },
  suit: { fontSize: 22, alignSelf: 'center' },
  red: { color: '#c0392b' },
  glowing: {
    shadowColor: '#f39c12',
    shadowOpacity: 0.9,
    shadowRadius: 12,
    borderColor: '#f39c12',
    borderWidth: 2,
  },
  abilityBadge: {
    position: 'absolute', bottom: 4, right: 4,
    backgroundColor: '#f39c12',
    borderRadius: 6, width: 12, height: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  abilityText: { fontSize: 7, color: '#fff' },
});