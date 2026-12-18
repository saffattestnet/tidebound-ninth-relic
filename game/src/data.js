// Tidebound card pool. Every name, suit and rule here is original to this game.
// Suits: ember, tide, thorn, star. A creature played to its matching shrine
// lane gains +1 attack (the shrine blessing), shown on the card in play.

export const SUITS = {
  ember: { label: 'Ember', glyph: '▲', color: '#ff7a45' },
  tide: { label: 'Tide', glyph: '●', color: '#39c2d7' },
  thorn: { label: 'Thorn', glyph: '♣', color: '#7ed957' },
  star: { label: 'Star', glyph: '✦', color: '#ffd166' },
};

export const LANES = [
  { id: 'ember', name: 'Ember Shrine', suit: 'ember', glyph: '▲', hint: 'Ember cards +1 ATK' },
  { id: 'tide', name: 'Tide Shrine', suit: 'tide', glyph: '●', hint: 'Tide cards +1 ATK' },
  { id: 'thorn', name: 'Thorn Shrine', suit: 'thorn', glyph: '♣', hint: 'Thorn cards +1 ATK' },
];

// kind: creature | spell. Keywords: rush, guard, drain, pierce, ward.
export const CARDS = [
  { id: 'cinder-imp', name: 'Cinder Imp', suit: 'ember', kind: 'creature', cost: 1, atk: 2, hp: 1, glyph: '♞', keywords: ['rush'], text: 'Rush. Attacks the turn it arrives.' },
  { id: 'ash-archer', name: 'Ash Archer', suit: 'ember', kind: 'creature', cost: 2, atk: 3, hp: 2, glyph: '➶', keywords: [], text: 'Arrows first, questions never.' },
  { id: 'magma-hound', name: 'Magma Hound', suit: 'ember', kind: 'creature', cost: 3, atk: 4, hp: 3, glyph: '♟', keywords: ['pierce'], text: 'Pierce. Excess damage hits the keeper.' },
  { id: 'phoenix-matriarch', name: 'Phoenix Matriarch', suit: 'ember', kind: 'creature', cost: 6, atk: 6, hp: 5, glyph: '☀', keywords: ['rush', 'drain'], text: 'Rush, Drain. Heals you for damage dealt.' },
  { id: 'mist-sprite', name: 'Mist Sprite', suit: 'tide', kind: 'creature', cost: 1, atk: 1, hp: 3, glyph: '☾', keywords: ['ward'], text: 'Ward. Ignores the first damage it takes.' },
  { id: 'coral-knight', name: 'Coral Knight', suit: 'tide', kind: 'creature', cost: 3, atk: 3, hp: 4, glyph: '♜', keywords: ['guard'], text: 'Guard. Enemies must strike it first.' },
  { id: 'leviathan-pup', name: 'Leviathan Pup', suit: 'tide', kind: 'creature', cost: 5, atk: 5, hp: 6, glyph: '⚓', keywords: [], text: 'Small now. The harbour remembers.' },
  { id: 'thorn-cub', name: 'Thorn Cub', suit: 'thorn', kind: 'creature', cost: 1, atk: 2, hp: 2, glyph: '♣', keywords: [], text: 'All bite, no bark.' },
  { id: 'briar-warden', name: 'Briar Warden', suit: 'thorn', kind: 'creature', cost: 4, atk: 3, hp: 6, glyph: '♝', keywords: ['guard', 'drain'], text: 'Guard, Drain. The hedge that drinks.' },
  { id: 'grove-titan', name: 'Grove Titan', suit: 'thorn', kind: 'creature', cost: 7, atk: 7, hp: 8, glyph: '♛', keywords: ['pierce'], text: 'Pierce. A walking forest fire break.' },
  { id: 'star-fox', name: 'Star Fox', suit: 'star', kind: 'creature', cost: 2, atk: 2, hp: 3, glyph: '✦', keywords: ['rush'], text: 'Rush. It was never where you looked.' },
  { id: 'comet-rider', name: 'Comet Rider', suit: 'star', kind: 'creature', cost: 4, atk: 5, hp: 3, glyph: '☄', keywords: ['rush', 'pierce'], text: 'Rush, Pierce. Downhill all the way.' },
  { id: 'oracle-moth', name: 'Oracle Moth', suit: 'star', kind: 'creature', cost: 3, atk: 2, hp: 4, glyph: '✧', keywords: ['ward'], text: 'Ward. It dreams your next draw.' },
  { id: 'sunflare', name: 'Sunflare', suit: 'ember', kind: 'spell', cost: 2, glyph: '☀', spell: 'damage', amount: 3, text: 'Deal 3 damage to any creature or keeper.' },
  { id: 'thorn-snare', name: 'Thorn Snare', suit: 'thorn', kind: 'spell', cost: 1, glyph: '♣', spell: 'damage', amount: 2, text: 'Deal 2 damage to any creature or keeper.' },
  { id: 'moonwell', name: 'Moonwell', suit: 'tide', kind: 'spell', cost: 2, glyph: '☾', spell: 'heal', amount: 5, text: 'Restore 5 life to your keeper. Draw a card.' },
  { id: 'starfall', name: 'Starfall', suit: 'star', kind: 'spell', cost: 4, glyph: '✦', spell: 'all', amount: 2, text: 'Deal 2 damage to every enemy creature.' },
  { id: 'second-dawn', name: 'Second Dawn', suit: 'star', kind: 'spell', cost: 3, glyph: '✧', spell: 'draw', amount: 2, text: 'Draw 2 cards and gain 1 energy this turn.' },
  { id: 'tide-surge', name: 'Tide Surge', suit: 'tide', kind: 'spell', cost: 2, glyph: '●', spell: 'buff', amount: 2, text: 'Give a friendly creature +2/+2.' },
];

export const byId = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// 24-card deck recipe (id, copies). Both keepers use it; the shuffle and the
// shrine blessings make every duel different.
export const DECK_RECIPE = [
  ['cinder-imp', 2], ['ash-archer', 2], ['magma-hound', 1], ['phoenix-matriarch', 1],
  ['mist-sprite', 2], ['coral-knight', 2], ['leviathan-pup', 1],
  ['thorn-cub', 2], ['briar-warden', 1], ['grove-titan', 1],
  ['star-fox', 2], ['comet-rider', 1], ['oracle-moth', 1],
  ['sunflare', 1], ['thorn-snare', 1], ['moonwell', 1], ['starfall', 1],
  ['second-dawn', 1], ['tide-surge', 1],
];

export const KEYWORD_HELP = {
  rush: 'Rush — can attack the turn it is played.',
  guard: 'Guard — enemy creatures must attack this first.',
  drain: 'Drain — damage it deals restores your life.',
  pierce: 'Pierce — excess damage continues to the keeper.',
  ward: 'Ward — ignores the first damage it would take.',
};
