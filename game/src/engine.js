// Tidebound rules engine: pure state transitions, no DOM. The controller in
// main.js renders this state and feeds it clicks; the AI uses the same moves.
import { CARDS, DECK_RECIPE, LANES, byId } from './data.js';

let uid = 1;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeDeck(rng) {
  const deck = [];
  for (const [id, copies] of DECK_RECIPE) {
    for (let i = 0; i < copies; i++) deck.push({ uid: uid++, card: byId[id] });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function keeper(name, title, rng) {
  return {
    name, title, life: 20, maxLife: 20, energy: 0, maxEnergy: 0,
    deck: makeDeck(rng), hand: [], discard: [], fatigue: 0,
    lanes: [null, null, null], relics: 0, damageDealt: 0,
  };
}

export function newGame(seed = Date.now() % 2147483647) {
  uid = 1;
  const rng = mulberry(seed);
  const state = {
    seed, rng, turn: 1, active: 'player', phase: 'title',
    player: keeper('You', 'Relic Hunter', rng),
    foe: keeper('Sister Vane', 'Keeper of the Ninth Relic', rng),
    log: [], winner: null, lastEvent: '',
  };
  for (let i = 0; i < 5; i++) { draw(state, 'player'); draw(state, 'foe'); }
  return state;
}

export function other(side) { return side === 'player' ? 'foe' : 'player'; }

export function log(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
  state.lastEvent = text;
}

export function draw(state, side, n = 1) {
  const k = state[side];
  for (let i = 0; i < n; i++) {
    if (k.deck.length === 0) {
      k.fatigue += 1;
      k.life -= k.fatigue;
      log(state, `${k.name} has no cards left — fatigue ${k.fatigue}.`);
      checkEnd(state);
      continue;
    }
    if (k.hand.length < 8) k.hand.push(k.deck.pop());
    else k.discard.push(k.deck.pop());
  }
}

export function startTurn(state, side) {
  const k = state[side];
  state.active = side;
  if (side === 'player' && k.maxEnergy > 0) state.turn += 1;
  k.maxEnergy = Math.min(7, k.maxEnergy + 1);
  k.energy = k.maxEnergy;
  for (const c of k.lanes) if (c) { c.ready = true; c.exhausted = false; }
  if (!(state.turn === 1 && side === 'player' && k.maxEnergy === 1)) draw(state, side);
  log(state, side === 'player' ? `Your turn ${state.turn}. Energy ${k.energy}.` : `${k.name} takes her turn.`);
}

export function beginDuel(state) {
  state.phase = 'play';
  state.player.maxEnergy = 0;
  startTurn(state, 'player');
  log(state, 'The duel for the Ninth Relic begins. Play a card, then strike.');
}

function creatureFrom(handCard, laneIndex) {
  const c = handCard.card;
  const blessed = LANES[laneIndex].suit === c.suit;
  return {
    uid: handCard.uid, card: c, lane: laneIndex,
    atk: c.atk + (blessed ? 1 : 0), hp: c.hp, maxHp: c.hp,
    blessed, ready: c.keywords.includes('rush'), exhausted: false,
    wardUp: c.keywords.includes('ward'),
  };
}

export function canPlay(state, side, handIndex) {
  const k = state[side];
  const held = k.hand[handIndex];
  if (!held || state.phase !== 'play' || state.active !== side) return false;
  if (held.card.cost > k.energy) return false;
  if (held.card.kind === 'creature') return k.lanes.some((l) => !l);
  return true;
}

// target: {lane} for creatures/buff, {side, lane|null} for damage spells.
export function playCard(state, side, handIndex, target = {}) {
  const k = state[side];
  const foe = state[other(side)];
  const held = k.hand[handIndex];
  if (!held || !canPlay(state, side, handIndex)) return false;
  const c = held.card;
  if (c.kind === 'creature') {
    const lane = target.lane;
    if (lane == null || k.lanes[lane]) return false;
    k.hand.splice(handIndex, 1);
    k.energy -= c.cost;
    k.lanes[lane] = creatureFrom(held, lane);
    log(state, `${k.name} plays ${c.name} to the ${LANES[lane].name}${k.lanes[lane].blessed ? ' — shrine blessing +1 ATK' : ''}.`);
    return true;
  }
  // Spells resolve immediately.
  if (c.spell === 'damage') {
    if (target.side == null) return false;
    k.hand.splice(handIndex, 1); k.energy -= c.cost;
    if (target.lane == null) hurtKeeper(state, side, target.side, c.amount, c.name);
    else hurtCreature(state, side, target.side, target.lane, c.amount, c.name);
    k.discard.push(held);
    return true;
  }
  if (c.spell === 'buff') {
    const lane = target.lane;
    if (lane == null || !k.lanes[lane]) return false;
    k.hand.splice(handIndex, 1); k.energy -= c.cost;
    k.lanes[lane].atk += c.amount; k.lanes[lane].hp += c.amount; k.lanes[lane].maxHp += c.amount;
    log(state, `${c.name}: ${k.lanes[lane].card.name} grows +${c.amount}/+${c.amount}.`);
    k.discard.push(held);
    return true;
  }
  k.hand.splice(handIndex, 1); k.energy -= c.cost; k.discard.push(held);
  if (c.spell === 'heal') {
    k.life = Math.min(k.maxLife, k.life + c.amount);
    draw(state, side);
    log(state, `${k.name} drinks from the Moonwell: +${c.amount} life, draw a card.`);
  } else if (c.spell === 'all') {
    log(state, `${k.name} calls Starfall on every enemy creature.`);
    for (let lane = 0; lane < 3; lane++) if (foe.lanes[lane]) hurtCreature(state, side, other(side), lane, c.amount, c.name);
  } else if (c.spell === 'draw') {
    k.energy += 1;
    draw(state, side, c.amount);
    log(state, `${k.name} greets the Second Dawn: draw ${c.amount}, +1 energy.`);
  }
  checkEnd(state);
  return true;
}

export function hurtKeeper(state, fromSide, toSide, amount, source) {
  const k = state[toSide];
  k.life -= amount;
  state[fromSide].damageDealt += amount;
  if (amount >= 4) state[fromSide].relics += 1;
  log(state, `${source} hits ${k.name} for ${amount}. Life ${Math.max(0, k.life)}.`);
  checkEnd(state);
}

export function hurtCreature(state, fromSide, toSide, lane, amount, source) {
  const k = state[toSide];
  const c = k.lanes[lane];
  if (!c) return 0;
  if (c.wardUp && amount > 0) {
    c.wardUp = false;
    log(state, `${c.card.name}'s Ward shrugs off ${source}.`);
    return 0;
  }
  c.hp -= amount;
  log(state, `${source} deals ${amount} to ${c.card.name} (${Math.max(0, c.hp)} HP left).`);
  if (c.hp <= 0) {
    k.lanes[lane] = null;
    k.discard.push({ uid: c.uid, card: c.card });
    state[fromSide].relics += 1;
    log(state, `${c.card.name} falls. ${state[fromSide].name} claims a relic shard.`);
  }
  return amount;
}

export function legalAttacks(state, side, lane) {
  const k = state[side];
  const foe = state[other(side)];
  const c = k.lanes[lane];
  if (!c || !c.ready || c.exhausted || state.active !== side || state.phase !== 'play') return [];
  const guards = foe.lanes.map((f, i) => (f && f.card.keywords.includes('guard') ? i : -1)).filter((i) => i >= 0);
  if (guards.length) return guards.map((i) => ({ lane: i }));
  const targets = foe.lanes.map((f, i) => (f ? { lane: i } : null)).filter(Boolean);
  targets.push({ lane: null }); // the keeper
  return targets;
}

export function attack(state, side, lane, targetLane) {
  const k = state[side];
  const foeSide = other(side);
  const foe = state[foeSide];
  const c = k.lanes[lane];
  if (!legalAttacks(state, side, lane).some((t) => t.lane === targetLane)) return false;
  c.exhausted = true;
  let dealt = 0;
  if (targetLane == null) {
    dealt = c.atk;
    hurtKeeper(state, side, foeSide, c.atk, c.card.name);
  } else {
    const defender = foe.lanes[targetLane];
    const before = defender.hp;
    dealt = hurtCreature(state, side, foeSide, targetLane, c.atk, c.card.name);
    if (c.card.keywords.includes('pierce') && dealt > before) {
      hurtKeeper(state, side, foeSide, dealt - before, `${c.card.name} (pierce)`);
    }
    // The defender strikes back if it survives.
    const still = foe.lanes[targetLane];
    if (still && still.hp > 0) hurtCreature(state, foeSide, side, lane, still.atk, still.card.name);
  }
  if (c.card.keywords.includes('drain') && dealt > 0 && k.lanes[lane]) {
    k.life = Math.min(k.maxLife, k.life + dealt);
    log(state, `Drain restores ${dealt} life to ${k.name}.`);
  }
  checkEnd(state);
  return true;
}

export function checkEnd(state) {
  if (state.phase !== 'play') return;
  if (state.foe.life <= 0 && state.player.life > 0) finish(state, 'player');
  else if (state.player.life <= 0) finish(state, 'foe');
}

function finish(state, winner) {
  state.phase = 'over';
  state.winner = winner;
  log(state, winner === 'player' ? 'Sister Vane yields the Ninth Relic. You win!' : 'The tide takes your last light. Sister Vane keeps the Relic.');
}

export function score(state, side) {
  const k = state[side];
  return k.relics * 100 + k.damageDealt * 10 + Math.max(0, k.life);
}

// --- Sister Vane: a readable, beatable AI using the same legal moves. ---
export function aiStep(state) {
  const side = 'foe';
  const k = state.foe;
  const foe = state.player;
  if (state.phase !== 'play' || state.active !== side) return 'done';

  // 1. Lethal / removal spells first.
  for (let i = 0; i < k.hand.length; i++) {
    const c = k.hand[i].card;
    if (!canPlay(state, side, i)) continue;
    if (c.spell === 'damage' && foe.life <= c.amount) { playCard(state, side, i, { side: 'player', lane: null }); return 'acted'; }
    if (c.spell === 'all' && foe.lanes.filter(Boolean).length >= 2) { playCard(state, side, i); return 'acted'; }
    if (c.spell === 'heal' && k.life <= 9) { playCard(state, side, i); return 'acted'; }
    if (c.spell === 'draw') { playCard(state, side, i); return 'acted'; }
    if (c.spell === 'buff') {
      const lane = k.lanes.findIndex((l) => l && l.ready && !l.exhausted);
      if (lane >= 0) { playCard(state, side, i, { lane }); return 'acted'; }
    }
    if (c.spell === 'damage') {
      const lane = foe.lanes.findIndex((l) => l && l.hp <= c.amount && l.atk >= 3);
      if (lane >= 0) { playCard(state, side, i, { side: 'player', lane }); return 'acted'; }
    }
  }
  // 2. Play the biggest affordable creature to its shrine if open.
  let best = -1; let bestLane = -1; let bestValue = -1;
  k.hand.forEach((held, i) => {
    if (held.card.kind !== 'creature' || !canPlay(state, side, i)) return;
    for (let lane = 0; lane < 3; lane++) {
      if (k.lanes[lane]) continue;
      const blessed = LANES[lane].suit === held.card.suit ? 1 : 0;
      const value = held.card.atk + blessed + held.card.hp + held.card.cost;
      if (value > bestValue) { bestValue = value; best = i; bestLane = lane; }
    }
  });
  if (best >= 0) { playCard(state, side, best, { lane: bestLane }); return 'acted'; }
  // 3. Attack: face when clear or lethal, else trade up.
  for (let lane = 0; lane < 3; lane++) {
    const targets = legalAttacks(state, side, lane);
    if (!targets.length) continue;
    const c = k.lanes[lane];
    const face = targets.find((t) => t.lane === null);
    const killable = targets.filter((t) => t.lane !== null && foe.lanes[t.lane].hp <= c.atk)
      .sort((a, b) => foe.lanes[b.lane].atk - foe.lanes[a.lane].atk)[0];
    if (face && (foe.life <= c.atk || !killable)) { attack(state, side, lane, null); return 'acted'; }
    if (killable) { attack(state, side, lane, killable.lane); return 'acted'; }
    const any = targets.find((t) => t.lane !== null);
    if (any && c.atk >= 4) { attack(state, side, lane, any.lane); return 'acted'; }
    if (face) { attack(state, side, lane, null); return 'acted'; }
  }
  return 'done';
}

export { CARDS };
