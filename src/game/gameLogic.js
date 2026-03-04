export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function getCardValue(rank) {
  if (rank === 'A') return 1;
  if (rank === 'J') return 11;
  if (rank === 'Q') return 12;
  if (rank === 'K') return 13;
  return parseInt(rank);
}

export function getCardAbility(rank) {
  if (['7', '8'].includes(rank)) return 'peek';
  if (['9', '10'].includes(rank)) return 'spy';
  if (['J', 'Q'].includes(rank)) return 'swap';
  if (rank === 'K') return 'spy_swap';
  return null;
}

export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${rank}${suit}`,
        rank,
        suit,
        value: getCardValue(rank),
        ability: getCardAbility(rank),
        faceUp: false,
      });
    }
  }
  return shuffleDeck(deck);
}

export function shuffleDeck(deck) {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function dealCards(deck, numPlayers = 4) {
  const hands = [];
  for (let i = 0; i < numPlayers; i++) {
    hands.push(deck.slice(i * 4, (i + 1) * 4).map(c => ({ ...c, faceUp: false })));
  }
  const remaining = deck.slice(numPlayers * 4);
  const drawPile = remaining.slice(0, -1);
  const discardPile = [{ ...remaining[remaining.length - 1], faceUp: true }];
  return { hands, drawPile, discardPile };
}

export function calculateScore(hand) {
  return hand.reduce((sum, card) => sum + card.value, 0);
}

// ─── AI DIFFICULTY ───────────────────────────────────────────────────────────

export function aiDecideAction(hand, discardTop, difficulty) {
  if (!hand || !Array.isArray(hand)) return 'draw';

  const knownCards = hand.filter(c => c && c._aiKnows);
  const unknownCount = hand.filter(c => c && !c._aiKnows).length;
  const knownScore = knownCards.reduce((s, c) => s + (c.value || 0), 0);

  const caboThreshold = { easy: 6, medium: 10, hard: 14 }[difficulty] ?? 10;
  const discardThreshold = { easy: 2, medium: 4, hard: 6 }[difficulty] ?? 4;

  const estimatedScore = knownScore + unknownCount * 6.5;

  if (estimatedScore <= caboThreshold && unknownCount === 0) return 'cabo';
  if (discardTop && discardTop.value <= discardThreshold) return 'take_discard';
  return 'draw';
}

export function aiChooseSwapIndex(hand, difficulty) {
  if (!hand || !Array.isArray(hand) || hand.length === 0) return 0;

  if (difficulty === 'easy') {
    return Math.floor(Math.random() * hand.length);
  }
  let highestIdx = 0;
  let highestVal = -1;
  hand.forEach((card, i) => {
    if (card && card._aiKnows && card.value > highestVal) {
      highestVal = card.value;
      highestIdx = i;
    }
  });
  return highestIdx;
}

export function aiShouldKeep(drawnCard, hand, swapIdx, difficulty) {
  if (!drawnCard || !hand || !Array.isArray(hand)) return false;

  if (difficulty === 'easy') {
    return drawnCard.value < 6;
  }
  const knownVal = hand[swapIdx]?._aiKnows ? hand[swapIdx].value : 7;
  const threshold = difficulty === 'hard' ? 5 : 7;
  return drawnCard.value < Math.min(knownVal, threshold);
}