// Nine Lanterns — Duel at Dusk Harbor. An original lane-duel card game:
// you and Keeper Marrow each guard a row of lanterns (your life total) across
// three harbor lanes. Spend energy to summon creatures and cast spells, order
// ready creatures to attack, and snuff out every enemy lantern first.
// All art is procedural SVG, all sound is synthesised WebAudio, no network.
const $app = document.getElementById('app');
const $status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = Number(params.get('seed') || 0) || (Date.now() % 2147483647);
function rng() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// suit: ember / tide / gale / stone. kind: creature / spell.
const DEFS = {
  pup:      { name: 'Ember Pup',          suit: 'ember', kind: 'creature', cost: 1, atk: 2, hp: 1, kw: ['Swift'], text: '<span class="kw">Swift</span> — can attack at once.', art: 'fox' },
  sprite:   { name: 'Puddle Sprite',      suit: 'tide',  kind: 'creature', cost: 1, atk: 1, hp: 3, kw: [], onPlay: 'heal1', text: 'When played, restore 1 lantern.', art: 'sprite' },
  moth:     { name: 'Gale Moth',          suit: 'gale',  kind: 'creature', cost: 2, atk: 2, hp: 2, kw: ['Swift'], text: '<span class="kw">Swift</span> — can attack at once.', art: 'moth' },
  crab:     { name: 'Harbor Crab',        suit: 'tide',  kind: 'creature', cost: 2, atk: 1, hp: 4, kw: ['Guard'], text: '<span class="kw">Guard</span> — must be attacked first.', art: 'crab' },
  fox:      { name: 'Lantern Fox',        suit: 'ember', kind: 'creature', cost: 3, atk: 3, hp: 3, kw: [], onPlay: 'ping1', text: 'When played, deal 1 to the foe.', art: 'fox' },
  koi:      { name: 'Stone Koi',          suit: 'stone', kind: 'creature', cost: 3, atk: 2, hp: 5, kw: ['Guard'], text: '<span class="kw">Guard</span> — must be attacked first.', art: 'koi' },
  gull:     { name: 'Storm Gull',         suit: 'gale',  kind: 'creature', cost: 3, atk: 4, hp: 2, kw: ['Swift'], text: '<span class="kw">Swift</span> — can attack at once.', art: 'gull' },
  owl:      { name: 'Dusk Owl',           suit: 'gale',  kind: 'creature', cost: 4, atk: 3, hp: 4, kw: [], onPlay: 'draw1', text: 'When played, draw a card.', art: 'owl' },
  serpent:  { name: 'Wave Serpent',       suit: 'tide',  kind: 'creature', cost: 4, atk: 4, hp: 5, kw: ['Splash'], text: '<span class="kw">Splash 1</span> — singes neighbouring lanes.', art: 'serpent' },
  golem:    { name: 'Moss Golem',         suit: 'stone', kind: 'creature', cost: 4, atk: 3, hp: 7, kw: ['Guard'], text: '<span class="kw">Guard</span> — must be attacked first.', art: 'golem' },
  stag:     { name: 'Ember Stag',         suit: 'ember', kind: 'creature', cost: 5, atk: 5, hp: 4, kw: ['Swift'], text: '<span class="kw">Swift</span> — can attack at once.', art: 'stag' },
  eel:      { name: 'Glass Eel',          suit: 'tide',  kind: 'creature', cost: 5, atk: 4, hp: 6, kw: ['Drain'], text: '<span class="kw">Drain</span> — its damage restores your lanterns.', art: 'serpent' },
  leviathan:{ name: 'Harbor Leviathan',   suit: 'tide',  kind: 'creature', cost: 6, atk: 7, hp: 7, kw: [], text: 'The tide itself, wearing scales.', art: 'serpent' },
  warden:   { name: 'Nine-Lantern Warden',suit: 'ember', kind: 'creature', cost: 7, atk: 6, hp: 9, kw: ['Guard', 'Drain'], text: '<span class="kw">Guard, Drain</span> — last light on the pier.', art: 'warden' },
  bolt:     { name: 'Kindling Bolt',      suit: 'ember', kind: 'spell', cost: 1, spell: 'bolt',   text: 'Deal 2 damage to a creature.', art: 'bolt' },
  breeze:   { name: 'Harbor Breeze',      suit: 'gale',  kind: 'spell', cost: 2, spell: 'breeze', text: 'Draw 2 cards. Restore 2 lanterns.', art: 'breeze' },
  gild:     { name: 'Gilding Oil',        suit: 'stone', kind: 'spell', cost: 2, spell: 'gild',   text: 'Give a friendly creature +2/+2.', art: 'gild' },
  frost:    { name: 'Frost on the Pier',  suit: 'tide',  kind: 'spell', cost: 2, spell: 'frost',  text: 'Freeze an enemy creature. Draw a card.', art: 'frost' },
  surge:    { name: 'Tide Surge',         suit: 'tide',  kind: 'spell', cost: 3, spell: 'surge',  text: 'Deal 2 damage to every enemy creature.', art: 'surge' },
  rekindle: { name: 'Rekindle',           suit: 'ember', kind: 'spell', cost: 3, spell: 'rekindle', text: 'Restore 6 lanterns.', art: 'rekindle' },
};
const DECKLIST = ['pup','pup','sprite','sprite','moth','moth','crab','crab','fox','fox','koi','koi','gull','gull','owl','owl','serpent','serpent','golem','golem','stag','eel','leviathan','warden','bolt','bolt','breeze','gild','frost','surge','rekindle'];
const LANES = ['West Pier', 'Lantern Market', 'Lighthouse Steps'];
const DIFFS = {
  casual:   { label: 'Calm Water', foeLife: 15, foeHand: 3, note: 'Keeper at 15 lanterns' },
  standard: { label: 'Dusk Duel',  foeLife: 18, foeHand: 4, note: 'Keeper at 18 lanterns' },
  storm:    { label: 'Storm Tide', foeLife: 22, foeHand: 5, note: 'Keeper at 22 lanterns, extra card' },
};
let uid = 1;
function makeCard(id) { const d = DEFS[id]; return { uid: uid++, id, atk: d.atk || 0, hp: d.hp || 0, maxhp: d.hp || 0, ready: false, frozen: false, justPlayed: false }; }
function makeSide(life) { return { life, maxlife: life, deck: shuffle(DECKLIST.map(makeCard)), hand: [], lanes: [null, null, null], energy: 0, maxEnergy: 1, fatigue: 0 }; }

let S = null; // game state
let muted = false;
function newGame(diffKey = 'standard') {
  const d = DIFFS[diffKey];
  S = {
    phase: 'play', diff: diffKey, turn: 1, active: 'you', busy: false,
    you: makeSide(20), foe: makeSide(d.foeLife),
    sel: null, log: [], stats: { played: 0, dealt: 0, taken: 0, kills: 0 }, winner: null, help: false, hitUid: 0,
  };
  draw(S.you, 4); draw(S.foe, d.foeHand);
  startTurn('you', true);
  say('The duel begins. You hold the first lantern. Play a card, then end your turn.');
}
function draw(side, n) {
  for (let i = 0; i < n; i++) {
    if (!side.deck.length) { side.fatigue++; hurtFace(side, side.fatigue, 'The empty deck bites'); continue; }
    const c = side.deck.pop();
    if (side.hand.length >= 8) { say(`A card burns away — hand is full.`); continue; }
    side.hand.push(c);
  }
}
function say(msg) { if (!S) return; S.log.unshift(msg); S.log = S.log.slice(0, 7); $status.textContent = msg; }
function other(who) { return who === 'you' ? 'foe' : 'you'; }
function nameOf(who) { return who === 'you' ? 'You' : 'Keeper Marrow'; }

function startTurn(who, first = false) {
  const side = S[who];
  S.active = who;
  side.maxEnergy = Math.min(7, side.maxEnergy + (first ? 1 : 1));
  if (first) side.maxEnergy = 2;
  side.energy = side.maxEnergy;
  for (const c of side.lanes) if (c) { c.ready = !c.frozen; if (c.frozen) { c.frozen = false; c.ready = false; } }
  if (!first) draw(side, 1);
  checkEnd();
}
function hurtFace(side, dmg, why) {
  side.life -= dmg;
  if (side === S.foe) S.stats.dealt += dmg; else S.stats.taken += dmg;
  if (why) say(`${why}: ${dmg} lantern${dmg === 1 ? '' : 's'} snuffed (${Math.max(0, side.life)} left).`);
  checkEnd();
}
function healFace(side, n) { side.life = Math.min(side.maxlife, side.life + n); }
function damageCreature(ownerKey, lane, dmg) {
  const c = S[ownerKey].lanes[lane]; if (!c) return false;
  c.hp -= dmg; S.hitUid = c.uid;
  if (c.hp <= 0) {
    S[ownerKey].lanes[lane] = null;
    if (ownerKey === 'foe') S.stats.kills++;
    say(`${DEFS[c.id].name} is snuffed out on the ${LANES[lane]}.`);
    return true;
  }
  return false;
}
function checkEnd() {
  if (!S || S.phase !== 'play') return;
  if (S.foe.life <= 0) { S.phase = 'over'; S.winner = 'you'; S.busy = false; chime('win'); }
  else if (S.you.life <= 0) { S.phase = 'over'; S.winner = 'foe'; S.busy = false; chime('lose'); }
}

// ---- playing cards ----
function canPlay(who, card) {
  const side = S[who], d = DEFS[card.id];
  if (side.energy < d.cost) return false;
  if (d.kind === 'creature') return side.lanes.some((l) => !l);
  if (d.spell === 'bolt' || d.spell === 'frost') return S[other(who)].lanes.some(Boolean);
  if (d.spell === 'gild') return side.lanes.some(Boolean);
  return true;
}
function playCreature(who, handIdx, lane) {
  const side = S[who], card = side.hand[handIdx], d = DEFS[card.id];
  if (!card || side.lanes[lane] || side.energy < d.cost) return false;
  side.energy -= d.cost; side.hand.splice(handIdx, 1);
  card.ready = d.kw.includes('Swift'); card.justPlayed = true;
  side.lanes[lane] = card;
  if (who === 'you') S.stats.played++;
  say(`${nameOf(who)} summon${who === 'you' ? '' : 's'} ${d.name} (${card.atk}/${card.hp}) on the ${LANES[lane]}.`);
  if (d.onPlay === 'heal1') healFace(side, 1);
  if (d.onPlay === 'ping1') hurtFace(S[other(who)], 1, `${d.name}'s lantern flares`);
  if (d.onPlay === 'draw1') draw(side, 1);
  chime('play'); checkEnd(); return true;
}
function playSpell(who, handIdx, targetLane = -1) {
  const side = S[who], foeSide = S[other(who)], card = side.hand[handIdx], d = DEFS[card.id];
  if (!card || side.energy < d.cost) return false;
  side.energy -= d.cost; side.hand.splice(handIdx, 1);
  if (who === 'you') S.stats.played++;
  say(`${nameOf(who)} cast${who === 'you' ? '' : 's'} ${d.name}.`);
  if (d.spell === 'bolt') damageCreature(other(who), targetLane, 2);
  if (d.spell === 'frost') { const c = foeSide.lanes[targetLane]; if (c) { c.frozen = true; c.ready = false; say(`${DEFS[c.id].name} is frozen to the pier.`); } draw(side, 1); }
  if (d.spell === 'gild') { const c = side.lanes[targetLane]; if (c) { c.atk += 2; c.hp += 2; c.maxhp += 2; say(`${DEFS[c.id].name} gleams at ${c.atk}/${c.hp}.`); } }
  if (d.spell === 'breeze') { draw(side, 2); healFace(side, 2); }
  if (d.spell === 'rekindle') healFace(side, 6);
  if (d.spell === 'surge') for (let l = 0; l < 3; l++) damageCreature(other(who), l, 2);
  chime('spell'); checkEnd(); return true;
}
// ---- combat ----
function guardLanes(who) { return S[who].lanes.map((c, i) => (c && DEFS[c.id].kw.includes('Guard') ? i : -1)).filter((i) => i >= 0); }
function attackTargets(who, lane) {
  // returns list of {type:'creature',lane} / {type:'face'}
  const foeKey = other(who), guards = guardLanes(foeKey), out = [];
  if (S[foeKey].lanes[lane]) out.push({ type: 'creature', lane });
  for (const g of guards) if (g !== lane) out.push({ type: 'creature', lane: g });
  if (!S[foeKey].lanes[lane] && !guards.length) out.push({ type: 'face' });
  return out;
}
function attack(who, lane, target) {
  const side = S[who], foeKey = other(who), atk = side.lanes[lane];
  if (!atk || !atk.ready || S.phase !== 'play') return false;
  atk.ready = false;
  const d = DEFS[atk.id];
  let dealt = 0;
  if (target.type === 'face') {
    dealt = atk.atk; hurtFace(S[foeKey], atk.atk, `${d.name} strikes the lanterns`);
  } else {
    const def = S[foeKey].lanes[target.lane];
    if (!def) return false;
    dealt = atk.atk;
    say(`${d.name} (${atk.atk}/${atk.hp}) attacks ${DEFS[def.id].name} (${def.atk}/${def.hp}).`);
    const defAtk = def.atk;
    damageCreature(foeKey, target.lane, atk.atk);
    if (side.lanes[lane] === atk) damageCreature(who, lane, defAtk);
  }
  if (d.kw.includes('Splash')) for (const l of [lane - 1, lane + 1]) if (l >= 0 && l < 3 && S[foeKey].lanes[l]) damageCreature(foeKey, l, 1);
  if (d.kw.includes('Drain') && dealt) { healFace(side, dealt); say(`${d.name} drains ${dealt} light back.`); }
  chime('hit'); checkEnd(); return true;
}

// ---- Keeper Marrow (AI) ----
const sleep = (ms) => new Promise((r) => setTimeout(r, SHOT ? 0 : ms));
async function foeTurn() {
  S.busy = true; render();
  await sleep(750);
  // play cards greedily: best value that fits, creatures to lanes facing danger first
  let guard = 0;
  while (S.phase === 'play' && guard++ < 12) {
    const side = S.foe;
    const options = side.hand.map((c, i) => ({ c, i })).filter(({ c }) => canPlay('foe', c));
    if (!options.length) break;
    options.sort((a, b) => cardValue(b.c) - cardValue(a.c));
    const { c, i } = options[0], d = DEFS[c.id];
    if (d.kind === 'creature') {
      let lane = side.lanes.findIndex((l, li) => !l && S.you.lanes[li]);
      if (lane < 0) lane = side.lanes.findIndex((l) => !l);
      if (!playCreature('foe', i, lane)) break;
    } else if (d.spell === 'bolt' || d.spell === 'frost') {
      const lanes = S.you.lanes.map((x, li) => ({ x, li })).filter(({ x }) => x);
      lanes.sort((a, b) => b.x.atk - a.x.atk);
      if (!playSpell('foe', i, lanes[0].li)) break;
    } else if (d.spell === 'gild') {
      const lanes = side.lanes.map((x, li) => ({ x, li })).filter(({ x }) => x);
      lanes.sort((a, b) => b.x.atk - a.x.atk);
      if (!playSpell('foe', i, lanes[0].li)) break;
    } else if (!playSpell('foe', i)) break;
    render(); await sleep(650);
  }
  // attacks
  for (let lane = 0; lane < 3 && S.phase === 'play'; lane++) {
    const c = S.foe.lanes[lane];
    if (!c || !c.ready) continue;
    const targets = attackTargets('foe', lane);
    let target = targets.find((t) => t.type === 'face');
    const killable = targets.filter((t) => t.type === 'creature' && S.you.lanes[t.lane] && S.you.lanes[t.lane].hp <= c.atk);
    if (S.you.life > c.atk && killable.length) {
      killable.sort((a, b) => S.you.lanes[b.lane].atk - S.you.lanes[a.lane].atk);
      target = killable[0];
    } else if (!target && targets.length) target = targets[0];
    if (target) { attack('foe', lane, target); render(); await sleep(620); }
  }
  if (S.phase === 'play') {
    S.turn++;
    startTurn('you');
    say(`Turn ${S.turn}. Your lanterns, your move — ${S.you.energy} energy.`);
  }
  S.busy = false; render();
}
function cardValue(c) { const d = DEFS[c.id]; return d.kind === 'creature' ? d.atk + d.hp + d.kw.length : 3 + d.cost; }
async function endTurn() {
  if (!S || S.phase !== 'play' || S.active !== 'you' || S.busy) return;
  S.sel = null;
  say('You lower your lantern. Keeper Marrow moves…');
  startTurn('foe'); render();
  await foeTurn();
}

// ---- procedural card art (SVG) ----
const SUIT_BG = { ember: ['#ffd9a0', '#e06a2c'], tide: ['#bfe6f7', '#2c6f9e'], gale: ['#c9f2df', '#2e8a6e'], stone: ['#e2d9f7', '#6a55a8'] };
const SUIT_MARK = { ember: '▲ Ember', tide: '≈ Tide', gale: '≋ Gale', stone: '◆ Stone' };
function art(kind, suit) {
  const [a, b] = SUIT_BG[suit];
  const sky = `<rect width="120" height="80" fill="${a}"/><rect y="52" width="120" height="28" fill="${b}" opacity=".55"/><circle cx="96" cy="16" r="9" fill="#fff3c4"/>`;
  const bodies = {
    fox: '<path d="M28 58 Q20 34 44 30 L52 14 L60 28 Q84 26 88 44 Q92 62 70 64 L40 64 Q30 64 28 58Z" fill="#c2541a"/><path d="M86 44 Q104 40 102 58 Q100 70 84 66Z" fill="#f3dfae"/><circle cx="58" cy="40" r="3" fill="#221105"/>',
    sprite: '<circle cx="60" cy="38" r="17" fill="#7fc4ea"/><circle cx="54" cy="34" r="3" fill="#123"/><circle cx="66" cy="34" r="3" fill="#123"/><path d="M50 46 Q60 54 70 46" stroke="#123" fill="none" stroke-width="2.5"/><path d="M20 66 Q35 58 50 66 T80 66 T110 66" stroke="#fff" fill="none" stroke-width="3"/>',
    moth: '<ellipse cx="38" cy="36" rx="24" ry="15" fill="#a8e6cf" transform="rotate(-24 38 36)"/><ellipse cx="82" cy="36" rx="24" ry="15" fill="#a8e6cf" transform="rotate(24 82 36)"/><ellipse cx="60" cy="44" rx="7" ry="18" fill="#2e6e5a"/><circle cx="60" cy="24" r="6" fill="#2e6e5a"/>',
    crab: '<ellipse cx="60" cy="52" rx="26" ry="15" fill="#d96c4a"/><circle cx="50" cy="34" r="5" fill="#fff"/><circle cx="70" cy="34" r="5" fill="#fff"/><circle cx="50" cy="34" r="2.4" fill="#123"/><circle cx="70" cy="34" r="2.4" fill="#123"/><circle cx="26" cy="42" r="11" fill="#e07a52"/><circle cx="94" cy="42" r="11" fill="#e07a52"/>',
    koi: '<path d="M18 48 Q44 26 74 40 Q96 50 104 42 L98 58 Q70 72 40 62 Q20 56 18 48Z" fill="#8d7bb8"/><path d="M18 48 L6 36 L10 60Z" fill="#6a55a8"/><circle cx="88" cy="48" r="3" fill="#fff"/><path d="M40 40 Q48 52 40 62 M58 38 Q66 50 58 64" stroke="#e2d9f7" fill="none" stroke-width="3"/>',
    gull: '<path d="M14 44 Q40 18 60 40 Q80 16 106 42 Q82 34 66 50 L54 50 Q38 34 14 44Z" fill="#f4fbff"/><circle cx="62" cy="46" r="6" fill="#fff"/><path d="M68 46 L80 49 L68 52Z" fill="#f2b544"/>',
    owl: '<ellipse cx="60" cy="44" rx="24" ry="26" fill="#5a4a7a"/><circle cx="50" cy="38" r="9" fill="#f6ead2"/><circle cx="70" cy="38" r="9" fill="#f6ead2"/><circle cx="50" cy="38" r="4" fill="#221105"/><circle cx="70" cy="38" r="4" fill="#221105"/><path d="M56 48 L64 48 L60 55Z" fill="#f2b544"/><path d="M40 20 L48 30 M80 20 L72 30" stroke="#5a4a7a" stroke-width="6"/>',
    serpent: '<path d="M8 62 Q30 34 52 54 T96 44 Q108 38 112 26" stroke="#2c8ab8" fill="none" stroke-width="13" stroke-linecap="round"/><circle cx="110" cy="24" r="9" fill="#3fa7d6"/><circle cx="113" cy="22" r="2.4" fill="#fff"/><path d="M14 72 Q30 64 46 72 T78 72 T110 72" stroke="#fff" fill="none" stroke-width="3"/>',
    golem: '<rect x="36" y="22" width="48" height="44" rx="10" fill="#7a6a9e"/><rect x="22" y="34" width="16" height="30" rx="7" fill="#6550a0"/><rect x="82" y="34" width="16" height="30" rx="7" fill="#6550a0"/><circle cx="50" cy="40" r="4" fill="#a8e6a1"/><circle cx="70" cy="40" r="4" fill="#a8e6a1"/><path d="M38 24 Q50 12 64 20 Q54 28 44 28Z" fill="#57a773"/>',
    stag: '<ellipse cx="58" cy="52" rx="28" ry="15" fill="#b85a24"/><circle cx="88" cy="36" r="11" fill="#c96a2e"/><path d="M84 26 L74 8 M84 26 L92 6 M78 16 L66 14 M90 15 L100 10" stroke="#7a3c14" stroke-width="4" fill="none"/><circle cx="91" cy="34" r="2.4" fill="#221105"/><path d="M40 64 L38 76 M76 64 L78 76" stroke="#7a3c14" stroke-width="5"/>',
    warden: '<rect x="46" y="14" width="28" height="38" rx="7" fill="#3a2a18"/><rect x="51" y="20" width="18" height="26" rx="4" fill="#ffd76e"/><circle cx="60" cy="33" r="7" fill="#fff3c4"/><path d="M40 66 Q60 50 80 66 L84 78 L36 78Z" fill="#5a3418"/><path d="M60 14 L60 6" stroke="#3a2a18" stroke-width="4"/>',
    bolt: '<path d="M66 4 L34 46 L56 46 L46 76 L88 32 L64 32Z" fill="#ffd76e" stroke="#c2541a" stroke-width="2.5"/>',
    breeze: '<path d="M12 30 Q52 16 84 30 Q98 36 90 46 Q82 54 72 46 M10 52 Q46 40 78 50" stroke="#fff" fill="none" stroke-width="6" stroke-linecap="round"/><path d="M88 18 q8 10 0 18 q-8-8 0-18" fill="#a8e6cf"/>',
    gild: '<path d="M52 8 h16 l4 14 q14 8 12 26 q-2 22-24 22 q-22 0-24-22 q-2-18 12-26Z" fill="#f2b544" stroke="#8a5a14" stroke-width="2.5"/><circle cx="60" cy="46" r="9" fill="#fff3c4"/>',
    frost: '<g stroke="#eaf7ff" stroke-width="4" stroke-linecap="round"><path d="M60 8 V72 M26 24 L94 60 M94 24 L26 60"/><path d="M60 8 l-8 10 M60 8 l8 10 M60 72 l-8-10 M60 72 l8-10"/></g>',
    surge: '<path d="M4 58 Q26 30 52 48 Q78 66 96 38 Q106 24 118 30 L118 80 L4 80Z" fill="#2c8ab8"/><path d="M4 58 Q26 30 52 48 Q78 66 96 38" stroke="#eaf7ff" fill="none" stroke-width="5"/>',
    rekindle: '<path d="M60 6 Q82 34 76 54 Q72 70 60 70 Q48 70 44 54 Q40 38 52 24 Q54 36 62 40 Q58 22 60 6Z" fill="#ff8a3d"/><path d="M60 34 Q70 48 66 58 Q63 66 60 66 Q55 64 54 56 Q54 46 60 34Z" fill="#ffd76e"/>',
  };
  return `<svg viewBox="0 0 120 80" aria-hidden="true">${sky}${bodies[kind] || bodies.warden}</svg>`;
}

// ---- sound (synthesised) ----
let AC = null;
function chime(kind) {
  if (muted || SHOT) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { play: [523, 784], spell: [880, 1175], hit: [196, 147], win: [523, 659, 784, 1047], lose: [392, 330, 262, 196], turn: [440] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'hit' ? 'sawtooth' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, AC.currentTime + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + i * 0.11 + 0.34);
      o.connect(g).connect(AC.destination); o.start(AC.currentTime + i * 0.11); o.stop(AC.currentTime + i * 0.11 + 0.36);
    });
  } catch (e) { /* sound is optional */ }
}

// ---- rendering ----
function cardHTML(card, opts = {}) {
  const d = DEFS[card.id];
  const classes = ['card', d.suit, d.kind === 'spell' ? 'spell' : '', opts.cls || '',
    card.justPlayed ? 'new' : '', S && S.hitUid === card.uid ? 'hit' : '', card.frozen ? 'frozen' : ''].join(' ');
  const badge = card.frozen ? '<div class="badge">❄ FROZEN</div>'
    : opts.board && d.kw.includes('Guard') ? '<div class="badge">🛡 GUARD</div>' : '';
  const stats = d.kind === 'creature'
    ? `<div class="stats"><div class="atk" title="Attack">${card.atk}</div><div class="hp ${card.hp < card.maxhp ? 'hurt' : ''}" title="Health">${card.hp}</div></div>`
    : '<div class="stats"><span class="spell-tag">✦ SPELL ✦</span></div>';
  return `<button class="${classes}" ${opts.attrs || ''} title="${d.name} — ${d.cost} energy">
    <div class="cost">${d.cost}</div><div class="suit">${SUIT_MARK[d.suit]}</div>
    <div class="art">${art(d.art, d.suit)}</div>
    <div class="name">${d.name}</div><div class="text">${d.text}</div>${badge}${stats}
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}</button>`;
}
function heroHTML(who) {
  const side = S[who], isYou = who === 'you';
  const selAttacker = S.sel && S.sel.type === 'board';
  const faceTargetable = isYou === false && selAttacker && S.active === 'you' && !S.busy
    && attackTargets('you', S.sel.lane).some((t) => t.type === 'face');
  const pips = Array.from({ length: 7 }, (_, i) => `<div class="pip ${i < side.energy ? 'on' : ''}"></div>`).join('');
  const backs = isYou ? '' : `<div class="opp-hand" title="Keeper Marrow's hand">${side.hand.map(() => '<div class="back">🏮</div>').join('')}<span class="count">${side.hand.length} cards in hand</span></div>`;
  return `<div class="hero-row">
    <div class="hero ${faceTargetable ? 'targetable' : ''}" ${faceTargetable ? 'data-action="attack-face"' : ''}>
      <div class="avatar ${isYou ? '' : 'keeper'}">${isYou ? '🧭' : '🦉'}</div>
      <div class="who"><b>${isYou ? 'You, the Lamplighter' : 'Keeper Marrow'}</b><span>${isYou ? 'defend the harbor' : 'snuffs every light'}</span></div>
      <div class="life">🏮 ${Math.max(0, side.life)}<small>lanterns / ${side.maxlife}</small></div>
      <div><div class="energy">${pips}</div><div class="energy-label">${side.energy}/${side.maxEnergy} energy</div></div>
    </div>${backs}
    <div class="deckbox"><b>${side.deck.length}</b>cards in deck</div>
  </div>`;
}
function laneHTML(who, lane) {
  const c = S[who].lanes[lane];
  const sel = S.sel;
  let cls = '', attrs = '';
  if (who === 'you' && sel && sel.type === 'hand' && S.active === 'you' && !S.busy) {
    const card = S.you.hand[sel.idx], d = card && DEFS[card.id];
    if (d && d.kind === 'creature' && !c && S.you.energy >= d.cost) { cls = 'playable'; attrs = `data-action="play-lane" data-lane="${lane}"`; }
    if (d && d.spell === 'gild' && c) { /* handled on card */ }
  }
  let inner = '<div class="empty-hint">·</div>';
  if (c) {
    let ccls = '', cattrs = '';
    if (who === 'you' && S.active === 'you' && !S.busy) {
      if (sel && sel.type === 'board' && sel.lane === lane) ccls = 'selected';
      else if (sel && sel.type === 'hand' && DEFS[S.you.hand[sel.idx].id].spell === 'gild') { ccls = 'targetable'; cattrs = `data-action="spell-target" data-lane="${lane}" data-side="you"`; }
      else if (c.ready) { ccls = 'ready'; cattrs = `data-action="select-board" data-lane="${lane}"`; }
    }
    if (who === 'foe' && S.active === 'you' && !S.busy && sel) {
      if (sel.type === 'board' && attackTargets('you', sel.lane).some((t) => t.type === 'creature' && t.lane === lane)) {
        ccls = 'targetable'; cattrs = `data-action="attack-creature" data-lane="${lane}"`;
      } else if (sel.type === 'hand' && ['bolt', 'frost'].includes(DEFS[S.you.hand[sel.idx].id].spell)) {
        ccls = 'targetable'; cattrs = `data-action="spell-target" data-lane="${lane}" data-side="foe"`;
      }
    }
    inner = cardHTML(c, { cls: ccls, attrs: cattrs, board: true });
  }
  return `<div class="lane ${cls}" ${attrs}><div class="lane-name">${LANES[lane]}</div>${inner}</div>`;
}
function detailHTML() {
  const sel = S.sel;
  if (sel && sel.type === 'hand' && S.you.hand[sel.idx]) {
    const d = DEFS[S.you.hand[sel.idx].id];
    const hint = d.kind === 'creature' ? 'Click a glowing lane to summon it.'
      : d.spell === 'bolt' || d.spell === 'frost' ? 'Click an enemy creature to target it.'
      : d.spell === 'gild' ? 'Click one of your creatures to gild it.'
      : 'Click the card again to cast it.';
    return `<b>${d.name}</b> · ${d.cost} energy · ${SUIT_MARK[d.suit]}<br>${d.text}<br><i>${hint}</i>`;
  }
  if (sel && sel.type === 'board' && S.you.lanes[sel.lane]) {
    const c = S.you.lanes[sel.lane], d = DEFS[c.id];
    return `<b>${d.name}</b> (${c.atk}/${c.hp}) is ready.<br><i>Click a red-ringed enemy — or Keeper Marrow's lanterns — to attack. Esc to stand down.</i>`;
  }
  return `<b>How to duel</b><br>Play cards with energy, then order glowing creatures to attack. A creature fights the foe across its lane, or strikes lanterns if the lane is open. <b>Guard</b> must be answered first. First to snuff every lantern wins.`;
}
function render() {
  if (!S) return;
  for (const side of [S.you, S.foe]) for (const c of side.lanes) if (c && c.justPlayed && !SHOT) setTimeout(() => { c.justPlayed = false; }, 400);
  const hand = S.you.hand.length
    ? S.you.hand.map((c, i) => cardHTML(c, {
        key: String(i + 1),
        cls: `${S.sel && S.sel.type === 'hand' && S.sel.idx === i ? 'selected' : ''} ${S.you.energy < DEFS[c.id].cost ? 'unaffordable' : ''}`,
        attrs: `data-action="select-hand" data-idx="${i}"`,
      })).join('')
    : '<div class="hand-empty">Your hand is empty — end the turn to draw.</div>';
  const over = S.phase === 'over' ? overlayHTML() : '';
  const help = S.help ? helpHTML() : '';
  $app.innerHTML = `<div class="stars"></div><div class="moon"></div>
  <div class="board-wrap"><section class="table">
    ${heroHTML('foe')}
    <div class="lanes">${[0, 1, 2].map((l) => laneHTML('foe', l)).join('')}</div>
    <div class="midline">⚔ &nbsp;the harbor lanes&nbsp; ⚔</div>
    <div class="lanes">${[0, 1, 2].map((l) => laneHTML('you', l)).join('')}</div>
    ${heroHTML('you')}
    <div class="hand">${hand}</div>
  </section>
  <aside class="rail">
    <div><h2>🏮 Nine Lanterns</h2><div class="sub">Duel at Dusk Harbor · ${DIFFS[S.diff].label}</div></div>
    <div class="turn-banner">Turn <b>${S.turn}</b> · ${S.phase === 'over' ? 'duel over' : S.busy || S.active === 'foe' ? "Keeper's move" : 'your move'}</div>
    <div class="score-line"><span>Your lanterns</span><b>🏮 ${Math.max(0, S.you.life)}</b></div>
    <div class="score-line"><span>Keeper's lanterns</span><b>🏮 ${Math.max(0, S.foe.life)}</b></div>
    <div class="detail">${detailHTML()}</div>
    <button class="btn" data-action="end-turn" ${S.active !== 'you' || S.busy || S.phase !== 'play' ? 'disabled' : ''}>End Turn ⏎</button>
    <div class="rowbtns">
      <button class="btn ghost" data-action="help">? How to play</button>
      <button class="btn ghost" data-action="mute">${muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    </div>
    <div class="log">${S.log.map((m) => `<div>${m}</div>`).join('')}</div>
    <div class="sub">Keys: 1–8 pick a card · Space end turn · H help · M mute · Esc cancel</div>
  </aside></div>${over}${help}`;
  if (SHOT) window.__nineLanterns = true;
}
function overlayHTML() {
  const win = S.winner === 'you';
  return `<div class="overlay"><div class="panel">
    <div class="lanterns ${win ? '' : 'dim'}">🏮 🏮 🏮 🏮 🏮</div>
    <h2>${win ? 'Every Lantern Lit!' : 'The Harbor Goes Dark'}</h2>
    <p class="tag">${win ? 'Keeper Marrow bows and relights the pier, one lantern at a time. You win the duel.' : 'Keeper Marrow snuffs your last lantern and the fog takes the harbor. You lose — this time.'}</p>
    <div class="stats-grid">
      <div><b>${S.turn}</b><span>turns</span></div>
      <div><b>${S.stats.played}</b><span>cards played</span></div>
      <div><b>${S.stats.dealt}</b><span>lanterns snuffed</span></div>
      <div><b>${S.stats.kills}</b><span>creatures felled</span></div>
    </div>
    <button class="big-btn" data-action="rematch">🏮 Duel Again</button>
    <div class="keys">or press Enter for a rematch on ${DIFFS[S.diff].label}</div>
  </div></div>`;
}
function helpHTML() {
  return `<div class="overlay"><div class="panel">
    <h2>How to Play</h2>
    <div class="howto">
      <div><b>1 · Summon &amp; cast</b>Energy refills and grows each turn (up to 7). Click a card in your hand, then a glowing lane. One creature per lane, three lanes each.</div>
      <div><b>2 · Attack</b>Creatures wake the turn after they arrive (Swift ones strike at once). Click a glowing creature, then its target: the foe across the lane, or the Keeper's lanterns if the lane is open. Defenders strike back.</div>
      <div><b>3 · Keywords</b><b>Guard</b> must be attacked before lanterns. <b>Drain</b> heals you for damage dealt. <b>Splash 1</b> singes neighbouring lanes. <b>Frozen</b> creatures skip an attack.</div>
    </div>
    <p>Both duelists draw from the same 31-card harbor deck — Ember, Tide, Gale and Stone. Empty decks bite: fatigue snuffs a growing number of your lanterns. Snuff all of Keeper Marrow's lanterns to win; lose yours and the fog wins.</p>
    <button class="big-btn" data-action="help">Back to the Duel</button>
  </div></div>`;
}
function titleHTML() {
  $app.innerHTML = `<div class="stars"></div><div class="moon"></div>
  <div class="overlay"><div class="panel">
    <div class="lanterns">🏮 🏮 🏮 🏮 🏮 🏮 🏮 🏮 🏮</div>
    <h1>Nine Lanterns</h1>
    <p class="tag">A duel of cards at dusk, on the last lit pier in the harbor.</p>
    <p>You are the Lamplighter. Across three harbor lanes, Keeper Marrow means to snuff every lantern you guard. Summon Ember pups, Tide serpents, Gale owls and Stone golems, cast harbor spells, and strike his lanterns down before yours go dark.</p>
    <div class="howto">
      <div><b>Summon</b>Spend energy on creatures and spells — costs, suits, attack and health are printed on every card.</div>
      <div><b>Attack</b>Order ready creatures across their lane, or straight at the Keeper's lanterns when the way is open.</div>
      <div><b>Win</b>Snuff all of Keeper Marrow's lanterns. Guard, Drain, Splash and Frost decide the close duels.</div>
    </div>
    <div class="diffrow">${Object.entries(DIFFS).map(([k, d]) => `<button class="diff ${k === 'standard' ? 'sel' : ''}" data-action="start" data-diff="${k}"><b>${d.label}</b><span>${d.note}</span></button>`).join('')}</div>
    <div class="keys">Mouse or keys 1–8 + Space · H for full rules · sound on, M to mute</div>
  </div></div>`;
  if (SHOT) window.__nineLanterns = true;
}

// ---- input ----
function selectHand(idx) {
  if (!S || S.phase !== 'play' || S.active !== 'you' || S.busy) return;
  const card = S.you.hand[idx]; if (!card) return;
  const d = DEFS[card.id];
  if (S.sel && S.sel.type === 'hand' && S.sel.idx === idx) {
    // second click casts untargeted spells
    if (d.kind === 'spell' && !['bolt', 'frost', 'gild'].includes(d.spell) && canPlay('you', card)) {
      S.sel = null; playSpell('you', idx);
    } else S.sel = null;
  } else {
    if (S.you.energy < d.cost) { say(`${d.name} costs ${d.cost} energy — you have ${S.you.energy}.`); }
    S.sel = { type: 'hand', idx };
    chime('turn');
  }
  render();
}
$app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'start') { newGame(el.dataset.diff); chime('play'); render(); return; }
  if (!S) return;
  if (a === 'rematch') { newGame(S.diff); render(); return; }
  if (a === 'help') { S.help = !S.help; render(); return; }
  if (a === 'mute') { muted = !muted; render(); return; }
  if (S.phase !== 'play' || S.busy || S.active !== 'you') return;
  if (a === 'end-turn') { endTurn(); return; }
  if (a === 'select-hand') selectHand(Number(el.dataset.idx));
  else if (a === 'play-lane' && S.sel && S.sel.type === 'hand') {
    if (playCreature('you', S.sel.idx, Number(el.dataset.lane))) S.sel = null;
    render();
  } else if (a === 'spell-target' && S.sel && S.sel.type === 'hand') {
    if (playSpell('you', S.sel.idx, Number(el.dataset.lane))) S.sel = null;
    render();
  } else if (a === 'select-board') { S.sel = { type: 'board', lane: Number(el.dataset.lane) }; chime('turn'); render(); }
  else if (a === 'attack-creature' && S.sel && S.sel.type === 'board') {
    attack('you', S.sel.lane, { type: 'creature', lane: Number(el.dataset.lane) }); S.sel = null; render();
  } else if (a === 'attack-face' && S.sel && S.sel.type === 'board') {
    attack('you', S.sel.lane, { type: 'face' }); S.sel = null; render();
  }
});
document.addEventListener('keydown', (e) => {
  if (!S) { if (e.key === 'Enter') { newGame('standard'); render(); } return; }
  if (e.key === 'm' || e.key === 'M') { muted = !muted; render(); return; }
  if (e.key === 'h' || e.key === 'H') { S.help = !S.help; render(); return; }
  if (S.phase === 'over' && e.key === 'Enter') { newGame(S.diff); render(); return; }
  if (S.phase !== 'play' || S.busy || S.active !== 'you') return;
  if (e.key === 'Escape') { S.sel = null; render(); }
  else if (e.key === ' ') { e.preventDefault(); endTurn(); }
  else if (/^[1-8]$/.test(e.key)) selectHand(Number(e.key) - 1);
});

// ---- staged screenshots (?shot=title|battle|win|lose) ----
function stageShot(kind) {
  if (kind === 'title') { titleHTML(); return; }
  newGame('standard');
  // build a rich mid-duel table deterministically
  const put = (side, lane, id, hp, ready) => { const c = makeCard(id); if (hp) c.hp = hp; c.ready = !!ready; side.lanes[lane] = c; };
  S.turn = 6; S.you.life = 14; S.foe.life = 11;
  S.you.maxEnergy = 5; S.you.energy = 5; S.foe.maxEnergy = 5; S.foe.energy = 1;
  put(S.foe, 0, 'koi', 4, false); put(S.foe, 1, 'serpent', 5, false); put(S.foe, 2, 'gull', 2, false);
  put(S.you, 0, 'fox', 3, true); put(S.you, 1, 'golem', 6, true);
  S.you.hand = ['stag', 'bolt', 'owl', 'breeze', 'warden'].map(makeCard);
  S.foe.hand = ['crab', 'frost', 'eel'].map(makeCard);
  S.you.deck = S.you.deck.slice(0, 17); S.foe.deck = S.foe.deck.slice(0, 16);
  S.sel = { type: 'hand', idx: 0 };
  S.log = ['Lantern Fox strikes the lanterns: 1 lantern snuffed (11 left).',
    'Keeper Marrow summons Wave Serpent (4/5) on the Lantern Market.',
    'Your Moss Golem gleams at 3/7 after Gilding Oil.',
    'Turn 6. Your lanterns, your move — 5 energy.'];
  S.stats = { played: 9, dealt: 9, taken: 6, kills: 3 };
  if (kind === 'win') { S.stats.dealt = 18; S.foe.life = 0; S.phase = 'over'; S.winner = 'you'; S.sel = null; }
  if (kind === 'lose') { S.stats.dealt = 14; S.you.life = 0; S.foe.life = 6; S.phase = 'over'; S.winner = 'foe'; S.sel = null; }
  render();
}
if (SHOT) stageShot(SHOT); else titleHTML();
