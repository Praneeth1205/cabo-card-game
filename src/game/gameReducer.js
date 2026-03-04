import {
  createDeck, dealCards, calculateScore,
  aiDecideAction, aiChooseSwapIndex, aiShouldKeep, shuffleDeck,
} from './gameLogic';

export const PHASES = {
  PEEK: 'peek',
  PEEK_PASS: 'peek_pass',
  PLAYER_TURN: 'player_turn',
  DRAW_CHOICE: 'draw_choice',
  ABILITY: 'ability',
  AI_TURN: 'ai_turn',
  PASS_PHONE: 'pass_phone',
  GAME_OVER: 'game_over',
};

export function buildPlayers(numPlayers, difficulty, mode) {
  if (mode === 'pass_play') {
    const players = [];
    for (let i = 0; i < numPlayers; i++) {
      players.push({ id: i, name: `Player ${i + 1}`, isHuman: true });
    }
    return players;
  }

  const players = [{ id: 0, name: 'You', isHuman: true }];
  const numAI = numPlayers - 1;
  let diffs = [];
  if (difficulty === 'mixed') {
    const all = ['easy', 'medium', 'hard'];
    for (let i = 0; i < numAI; i++) diffs.push(all[i % all.length]);
  } else {
    for (let i = 0; i < numAI; i++) diffs.push(difficulty);
  }
  for (let i = 0; i < numAI; i++) {
    const d = diffs[i];
    const label = d.charAt(0).toUpperCase() + d.slice(1);
    players.push({
      id: i + 1,
      name: numAI === 1 ? `AI ${label}` : `AI ${label} ${i + 1}`,
      isHuman: false,
      difficulty: d,
    });
  }
  return players;
}

export function createInitialState(config = {}) {
  const numPlayers = config.numPlayers || 4;
  const difficulty = config.difficulty || 'mixed';
  const mode = config.mode || 'ai';
  const activePlayers = buildPlayers(numPlayers, difficulty, mode);

  const deck = createDeck();
  const { hands, drawPile, discardPile } = dealCards(deck, activePlayers.length);

  const peekOrder = mode === 'pass_play'
    ? activePlayers.map(p => p.id)
    : [0];

  return {
    phase: PHASES.PEEK,
    activePlayers,
    mode,
    hands,
    drawPile,
    discardPile,
    drawnCard: null,
    currentPlayer: 0,
    peekingPlayer: 0,
    peekOrder,
    peekOrderIndex: 0,
    peekCount: 0,
    peekCardIndex: null,
    peekFlipBack: false,
    peekOwner: null,
    caboCaller: null,
    lastRound: false,
    lastRoundPlayers: [],
    message: `${activePlayers[0].name}: Peek at 2 of your cards!`,
    abilityCard: null,
    abilityTargetPlayer: null,
    scores: null,
    winner: null,
  };
}

export function gameReducer(state, action) {
  switch (action.type) {

    // ── PEEK PHASE ────────────────────────────────────────────────────────────
    case 'PEEK_CARD': {
      if (state.phase !== PHASES.PEEK || state.peekCount >= 2) return state;
      const pp = state.peekingPlayer;
      const hands = state.hands.map((hand, pi) =>
        pi === pp
          ? hand.map((c, i) => i === action.index ? { ...c, faceUp: true } : c)
          : hand
      );
      const peekCount = state.peekCount + 1;
      return {
        ...state, hands, peekCount,
        peekCardIndex: action.index,
        peekFlipBack: true,
        message: peekCount < 2 ? 'Peek at one more card.' : 'Memorise your card!',
      };
    }

    case 'FLIP_BACK_PEEK': {
      const pp = state.peekingPlayer;
      const hands = state.hands.map((hand, pi) =>
        pi === pp ? hand.map(c => ({ ...c, faceUp: false })) : hand
      );

      if (state.peekCount >= 2) {
        const nextPeekIndex = state.peekOrderIndex + 1;
        const allPeeked = nextPeekIndex >= state.peekOrder.length;

        if (allPeeked) {
          if (state.mode === 'pass_play') {
            // All players peeked — show final pass screen to start game
            return {
              ...state, hands,
              peekFlipBack: false, peekCardIndex: null,
              peekOrderIndex: nextPeekIndex,
              phase: PHASES.PEEK_PASS,
              message: 'All players have peeked! Ready to start.',
            };
          }
          // AI mode — start game directly
          return {
            ...state, hands,
            peekFlipBack: false, peekCardIndex: null,
            phase: PHASES.PLAYER_TURN,
            currentPlayer: 0,
            message: 'Your turn! Draw a card or call CABO.',
          };
        }

        // More players need to peek — pass phone
        const nextPeekingPlayer = state.peekOrder[nextPeekIndex];
        const nextPlayer = state.activePlayers[nextPeekingPlayer];
        return {
          ...state, hands,
          peekFlipBack: false, peekCardIndex: null,
          peekOrderIndex: nextPeekIndex,
          phase: PHASES.PEEK_PASS,
          peekingPlayer: nextPeekingPlayer,
          peekCount: 0,
          message: `Pass phone to ${nextPlayer.name}`,
        };
      }

      // Still has one more card to peek
      return {
        ...state, hands,
        peekFlipBack: false, peekCardIndex: null,
        message: 'Peek at one more card.',
      };
    }

    case 'CONFIRM_PEEK_PASS': {
      const nextPeekIndex = state.peekOrderIndex;
      const nextPeekingPlayer = state.peekOrder?.[nextPeekIndex];
      const nextPlayer = state.activePlayers?.[nextPeekingPlayer];

      // peekOrderIndex is past the end — all done, start game
      if (nextPeekingPlayer === undefined || nextPeekingPlayer === null) {
        return {
          ...state,
          phase: PHASES.PASS_PHONE,
          currentPlayer: 0,
          message: 'Game starts! Pass phone to Player 1.',
        };
      }

      // Next player's peek turn
      return {
        ...state,
        phase: PHASES.PEEK,
        peekingPlayer: nextPeekingPlayer,
        peekCount: 0,
        peekCardIndex: null,
        peekFlipBack: false,
        message: `${nextPlayer.name}: Peek at 2 of your cards!`,
      };
    }

    // ── GAME PHASES ───────────────────────────────────────────────────────────
    case 'CALL_CABO': {
      if (state.phase !== PHASES.PLAYER_TURN) return state;
      const caboPlayer = state.currentPlayer;
      const caboState = {
        ...state,
        caboCaller: caboPlayer,
        lastRound: true,
        lastRoundPlayers: [caboPlayer],
      };
      const update = advanceTurnState(caboState);
      return {
        ...caboState,
        ...update,
        message: `${state.activePlayers[caboPlayer].name} called CABO! Everyone gets one last turn...`,
      };
    }

    case 'DRAW_FROM_PILE': {
      if (state.phase !== PHASES.PLAYER_TURN) return state;
      let drawPile = [...state.drawPile];
      let discardPile = [...state.discardPile];
      if (drawPile.length === 0) {
        const top = discardPile.pop();
        drawPile = shuffleDeck(discardPile);
        discardPile = [top];
      }
      const drawnCard = { ...drawPile.pop(), faceUp: true };
      return {
        ...state, drawPile, drawnCard,
        phase: PHASES.DRAW_CHOICE,
        message: `Drew ${drawnCard.rank}${drawnCard.suit}. Swap or discard?`,
      };
    }

    case 'TAKE_DISCARD': {
      if (state.phase !== PHASES.PLAYER_TURN) return state;
      const discardPile = [...state.discardPile];
      const drawnCard = { ...discardPile.pop(), faceUp: true };
      return {
        ...state, discardPile, drawnCard,
        phase: PHASES.DRAW_CHOICE,
        message: `Took ${drawnCard.rank}${drawnCard.suit}. Swap with one of your cards.`,
      };
    }

    case 'DISCARD_DRAWN': {
      if (state.phase !== PHASES.DRAW_CHOICE) return state;
      const discardPile = [...state.discardPile, { ...state.drawnCard, faceUp: true }];
      if (state.drawnCard.ability) {
        return {
          ...state, discardPile, drawnCard: null,
          abilityCard: state.drawnCard,
          phase: PHASES.ABILITY,
          message: getAbilityMessage(state.drawnCard.ability),
        };
      }
      return advanceTurn({ ...state, discardPile, drawnCard: null });
    }

    case 'SWAP_CARD': {
      if (state.phase !== PHASES.DRAW_CHOICE) return state;
      const cp = state.currentPlayer;
      const hands = state.hands.map((hand, pi) =>
        pi === cp
          ? hand.map((c, i) => i === action.index
              ? { ...state.drawnCard, faceUp: false } : c)
          : hand
      );
      const discardPile = [
        ...state.discardPile,
        { ...state.hands[cp][action.index], faceUp: true },
      ];
      return advanceTurn({ ...state, hands, discardPile, drawnCard: null });
    }

    case 'USE_ABILITY': {
      const { abilityType, targetPlayer, targetIndex, secondTargetIndex } = action;
      const cp = state.currentPlayer;
      let hands = state.hands.map(h => [...h]);

      if (abilityType === 'peek') {
        hands[cp] = hands[cp].map((c, i) =>
          i === targetIndex ? { ...c, faceUp: true } : c
        );
        return {
          ...state, hands, abilityCard: null,
          peekCardIndex: targetIndex,
          peekFlipBack: true,
          peekOwner: 'player',
          message: 'Memorise your card!',
        };
      } else if (abilityType === 'spy') {
        hands[targetPlayer] = hands[targetPlayer].map((c, i) =>
          i === targetIndex ? { ...c, faceUp: true } : c
        );
        return {
          ...state, hands, abilityCard: null,
          peekCardIndex: targetIndex,
          peekFlipBack: true,
          peekOwner: `ai_${targetPlayer}`,
          abilityTargetPlayer: targetPlayer,
          message: `Memorise ${state.activePlayers[targetPlayer]?.name}'s card!`,
        };
      } else if (abilityType === 'swap') {
        const temp = { ...hands[cp][targetIndex] };
        hands[cp][targetIndex] = { ...hands[targetPlayer][secondTargetIndex], faceUp: false };
        hands[targetPlayer][secondTargetIndex] = { ...temp, faceUp: false };
        return advanceTurn({ ...state, hands, abilityCard: null });
      }
      return state;
    }

    case 'FLIP_BACK_ABILITY': {
      let hands = state.hands.map(h => [...h]);
      if (state.peekOwner === 'player') {
        hands[state.currentPlayer] = hands[state.currentPlayer].map((c, i) =>
          i === state.peekCardIndex ? { ...c, faceUp: false } : c
        );
      } else if (state.peekOwner?.startsWith('ai_')) {
        const pi = parseInt(state.peekOwner.split('_')[1]);
        if (hands[pi]) {
          hands[pi] = hands[pi].map((c, i) =>
            i === state.peekCardIndex ? { ...c, faceUp: false } : c
          );
        }
      }
      return advanceTurn({
        ...state, hands,
        peekFlipBack: false,
        peekCardIndex: null,
        peekOwner: null,
        abilityTargetPlayer: null,
      });
    }

    case 'SKIP_ABILITY':
      return advanceTurn({ ...state, abilityCard: null });

    case 'AI_TAKE_TURN':
      return performAiTurn(state);

    case 'CONFIRM_PASS': {
      const next = state.currentPlayer;
      const player = state.activePlayers[next];
      return {
        ...state,
        phase: PHASES.PLAYER_TURN,
        message: `${player.name}: Draw a card or call CABO.`,
      };
    }

    case 'REVEAL_ALL': {
      const hands = state.hands.map(h => h.map(c => ({ ...c, faceUp: true })));
      const scores = hands.map(h => calculateScore(h));
      const minScore = Math.min(...scores);
      const winner = scores.indexOf(minScore);
      return {
        ...state, hands,
        phase: PHASES.GAME_OVER,
        scores, winner,
        message: 'Game Over!',
      };
    }

    case 'NEW_GAME':
      return createInitialState(action.config || {});

    default:
      return state;
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function advanceTurnState(state) {
  const totalPlayers = state.activePlayers.length;
  const lastRoundPlayers = [...(state.lastRoundPlayers || []), state.currentPlayer];
  let next = (state.currentPlayer + 1) % totalPlayers;

  if (state.lastRound) {
    const allDone = state.activePlayers.every(p =>
      p.id === state.caboCaller || lastRoundPlayers.includes(p.id)
    );
    if (allDone) {
      return {
        lastRoundPlayers,
        phase: PHASES.GAME_OVER,
        message: 'Revealing scores...',
      };
    }
    if (next === state.caboCaller) next = (next + 1) % totalPlayers;
  }

  const nextPlayer = state.activePlayers[next];
  const isNextHuman = nextPlayer?.isHuman;

  return {
    lastRoundPlayers,
    currentPlayer: next,
    phase: isNextHuman
      ? (state.mode === 'pass_play' ? PHASES.PASS_PHONE : PHASES.PLAYER_TURN)
      : PHASES.AI_TURN,
    message: isNextHuman
      ? (state.mode === 'pass_play'
          ? `Pass phone to ${nextPlayer?.name}`
          : `${nextPlayer?.name}: Draw or call CABO.`)
      : `${nextPlayer?.name} is thinking...`,
  };
}

function advanceTurn(state) {
  return { ...state, ...advanceTurnState(state) };
}

function performAiTurn(state) {
  const pi = state.currentPlayer;
  const player = state.activePlayers?.[pi];
  if (!player || !state.hands?.[pi]) return advanceTurn(state);

  const difficulty = player.difficulty;
  let drawPile = [...state.drawPile];
  let discardPile = [...state.discardPile];
  let hands = state.hands.map(h => [...h]);
  const discardTop = discardPile[discardPile.length - 1];
  const decision = aiDecideAction(hands[pi], discardTop, difficulty);

  if (decision === 'cabo') {
    const caboState = {
      ...state,
      caboCaller: pi,
      lastRound: true,
      lastRoundPlayers: [pi],
    };
    const update = advanceTurnState(caboState);
    return {
      ...caboState, ...update,
      message: `${player.name} called CABO! Everyone gets one last turn...`,
    };
  }

  let drawnCard;
  if (decision === 'take_discard') {
    drawnCard = discardPile.pop();
  } else {
    if (drawPile.length === 0) {
      const top = discardPile.pop();
      drawPile = shuffleDeck(discardPile);
      discardPile = [top];
    }
    drawnCard = drawPile.pop();
  }
  if (!drawnCard) return advanceTurn(state);

  const swapIdx = aiChooseSwapIndex(hands[pi], difficulty);
  const shouldKeep = aiShouldKeep(drawnCard, hands[pi], swapIdx, difficulty);
  if (shouldKeep) {
    discardPile.push({ ...hands[pi][swapIdx], faceUp: true });
    hands[pi][swapIdx] = { ...drawnCard, faceUp: false, _aiKnows: true };
  } else {
    discardPile.push({ ...drawnCard, faceUp: true });
  }

  return advanceTurn({ ...state, drawPile, discardPile, hands });
}

function getAbilityMessage(ability) {
  if (ability === 'peek') return 'Ability: Tap one of your own cards to peek!';
  if (ability === 'spy') return "Ability: Tap any opponent's card to spy!";
  if (ability === 'swap') return "Ability: Tap your card then an opponent's to swap!";
  if (ability === 'spy_swap') return "Ability: Tap opponent's card to peek then swap!";
  return 'Use your ability!';
}